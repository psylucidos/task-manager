import { ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, Repository, SelectQueryBuilder } from 'typeorm';
import { RecurringTask, RecurringTaskCompletion } from './recurringTask.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
import { Task } from '../tasks/task.entity';
import { CompleteRecurringTaskDto, RecurringTaskWithExcuseData } from './recurringTasks.dtos';

@Injectable()
export class RecurringTasksService {
  constructor(
    @InjectRepository(RecurringTask)
    private recurringTasksRepository: Repository<RecurringTask>,
    @InjectRepository(RecurringTaskCompletion)
    private recurringTaskCompletionsRepository: Repository<RecurringTaskCompletion>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
  ) {}

  private createRecurringTasksWithExcuseDataQuery(): SelectQueryBuilder<RecurringTask> {
    return this.recurringTasksRepository
      .createQueryBuilder('recurring_task')
      .leftJoinAndSelect('recurring_task.completions', 'completions')
      .addSelect(`
        EXISTS (
          SELECT 1
          FROM recurring_task_excuse te
          WHERE te."recurringTaskId" = recurring_task.id
            AND te."date" <= NOW()
            AND (te."date" + te."duration"::interval) > NOW()
        )
      `, 'recurring_task_excused')
      .addSelect(`
        (
          SELECT (te."date" + te."duration"::interval)
          FROM recurring_task_excuse te
          WHERE te."recurringTaskId" = recurring_task.id
            AND te."date" <= NOW()
            AND (te."date" + te."duration"::interval) > NOW()
          ORDER BY te."date" DESC
          LIMIT 1
        )
      `, 'recurring_task_excuse_expires_at');
  }

  isRecurringTaskCompleted(recurringTask: RecurringTask, userTimezone: string, limitingTime?: string): boolean {
    const nowLocal: Dayjs = limitingTime
      ? dayjs.utc(limitingTime).tz(userTimezone)
      : dayjs.utc().tz(userTimezone);
    const startDate: Dayjs = dayjs.utc(recurringTask.startDate).tz(userTimezone);

    if (!recurringTask.completions || recurringTask.completions.length === 0) {
      return false;
    }

    // check for any early completion before or on startDate (counts for first interval)
    const hasEarlyCompletion = recurringTask.completions.some(c => {
      const completedDate = dayjs(c.completedDate);
      return completedDate.isSameOrBefore(startDate);
    });

    if (hasEarlyCompletion && nowLocal.isBefore(startDate)) {
      return true; // user completed before it even began
    }

    if (nowLocal.isBefore(startDate)) {
      return false; // task hasn't started yet and wasn't completed early
    }

    let intervalStart: Dayjs;
    let intervalEnd: Dayjs;

    switch (recurringTask.interval) {
      case 'daily': {
        const daysPassed = nowLocal.diff(startDate, 'day');
        intervalStart = startDate.add(daysPassed, 'day').startOf('day');
        intervalEnd = intervalStart.endOf('day');
        break;
      }
      case 'weekly': {
        const weeksPassed = nowLocal.diff(startDate.add(1, 'day'), 'week');
        const dateOfEndOfLastInterval = startDate.add(weeksPassed, 'week');

        if (dateOfEndOfLastInterval.isSame(startDate)) {
          intervalStart = dateOfEndOfLastInterval;
          intervalEnd = intervalStart.add(1, 'week').endOf('day');
        } else {
          intervalStart = dateOfEndOfLastInterval.add(1, 'day');
          intervalEnd = intervalStart.add(1, 'week').subtract(1, 'day').endOf('day');
        }
        break;
      }
      case 'fortnightly': {
        const weeksPassed = nowLocal.diff(startDate.add(1, 'day'), 'week');
        const fortnightsPassed = Math.floor(weeksPassed / 2);
        const dateOfEndOfLastInterval = startDate.add(fortnightsPassed*2, 'week');

        if (dateOfEndOfLastInterval.isSame(startDate)) {
          intervalStart = dateOfEndOfLastInterval;
          intervalEnd = intervalStart.add(2, 'week').endOf('day');
        } else {
          intervalStart = dateOfEndOfLastInterval.add(1, 'day');
          intervalEnd = intervalStart.add(2, 'week').subtract(1, 'day').endOf('day');
        }
        break;
      }
      case 'monthly': {
        const monthsPassed = nowLocal.diff(startDate.add(1, 'day'), 'month');
        const dateOfEndOfLastInterval = startDate.add(monthsPassed, 'month');

        if (dateOfEndOfLastInterval.isSame(startDate)) {
          intervalStart = dateOfEndOfLastInterval;
          intervalEnd = intervalStart.add(1, 'month').endOf('day');
        } else {
          intervalStart = dateOfEndOfLastInterval.add(1, 'day');
          intervalEnd = intervalStart.add(1, 'month').subtract(1, 'day').endOf('day');
        }
        break;
      }
      case 'yearly': {
        const yearsPassed = nowLocal.diff(startDate.add(1, 'day'), 'year');
        const dateOfEndOfLastInterval = startDate.add(yearsPassed, 'year');

        if (dateOfEndOfLastInterval.isSame(startDate)) {
          intervalStart = dateOfEndOfLastInterval;
          intervalEnd = intervalStart.add(1, 'year').endOf('day');
        } else {
          intervalStart = dateOfEndOfLastInterval.add(1, 'day');
          intervalEnd = intervalStart.add(1, 'year').subtract(1, 'day').endOf('day');
        }
        break;
      }
      default: {
        throw new Error(`Unsupported interval: ${recurringTask.interval}`);
      }
    }

    if (limitingTime) {
      intervalEnd = dayjs.utc(limitingTime);
    }

    // check for any completion within the current interval
    if (recurringTask.completions) {
      return recurringTask.completions.some(c => {
        const completedDate = dayjs.utc(c.completedDate).tz(userTimezone);
        return completedDate.isBetween(intervalStart, intervalEnd, null, '[]'); // inclusive
      });
    }

    return false;
  }

  getRecurringTaskDueDate(recurringTask: RecurringTask, time: string, userTimezone: string): Dayjs {
    const now = dayjs.utc(time).tz(userTimezone).startOf('day');
    let dueDate = dayjs.utc(recurringTask.startDate).tz(userTimezone);
  
    const allDays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const selectedDays: string[] = recurringTask.selectedDays;
  
    while (dueDate.isBefore(now)) {
      if (recurringTask.interval === 'daily') {
        dueDate = dueDate.add(1, 'day');
      } else if (recurringTask.interval === 'weekly') {
        dueDate = dueDate.add(1, 'day');
      } else if (recurringTask.interval === 'fortnightly') {
        dueDate = dueDate.add(2, 'week');
      } else if (recurringTask.interval === 'monthly') {
        dueDate = dueDate.add(1, 'month');
      } else if (recurringTask.interval === 'yearly') {
        dueDate = dueDate.add(1, 'year');
      }
    }

    if (recurringTask.interval === 'daily') {
      for (let i = 0; i < 7; i += 1) {
        if (selectedDays.includes(allDays[dueDate.day()])) {
          break;
        } else {
          dueDate = dueDate.add(1, 'day');
        }
      }
    }
  
    return dueDate;
  }

  async getRecurringTasks(owner: TaskManagerUser): Promise<RecurringTaskWithExcuseData[]> {
    const recurringTasks = await this.createRecurringTasksWithExcuseDataQuery()
      .where('recurring_task.ownerId = :ownerId', { ownerId: owner.id })
      .getRawAndEntities();

    const enriched: RecurringTaskWithExcuseData[] = recurringTasks.entities.map((recurringTask) => {
      const raw = recurringTasks.raw.find(r => r.recurring_task_id === recurringTask.id);

      return {
        ...recurringTask,
        completed: this.isRecurringTaskCompleted(recurringTask, owner.timezone),
        dueDate: this.getRecurringTaskDueDate(recurringTask, dayjs().utc().toISOString(), owner.timezone).toISOString(),
        excused: raw?.recurring_task_excused ?? false,
        excuseExpiresAt: raw?.recurring_task_excuse_expires_at ?? null,
      }
    });

    return enriched;
  }

  async getRecurringTaskById(owner: TaskManagerUser, id: number): Promise<RecurringTaskWithExcuseData> {
    const recurringTasks = await this.createRecurringTasksWithExcuseDataQuery()
      .where('recurring_task.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('recurring_task.id = :id', { id })
      .getRawAndEntities();

    const enriched: RecurringTaskWithExcuseData[] = recurringTasks.entities.map((recurringTask) => {
      const raw = recurringTasks.raw.find(r => r.recurring_task_id === recurringTask.id);

      return {
        ...recurringTask,
        completed: this.isRecurringTaskCompleted(recurringTask, owner.timezone),
        dueDate: this.getRecurringTaskDueDate(recurringTask, dayjs().utc().toISOString(), owner.timezone).toISOString(),
        excused: raw?.recurring_task_excused ?? false,
        excuseExpiresAt: raw?.recurring_task_excuse_expires_at ?? null,
      }
    });

    if (enriched[0]) {
      return enriched[0];
    } else {
      throw new NotFoundException('Cannot find recurring task!');
    }
  }

  async getRecurringTasksByProject(owner: TaskManagerUser, projectId: number): Promise<RecurringTaskWithExcuseData[]> {
    const project: Project = await this.projectRepository.findOneBy({ id: projectId });

    if (project) {
      const recurringTasks = await this.createRecurringTasksWithExcuseDataQuery()
        .where('recurring_task.ownerId = :ownerId', { ownerId: owner.id })
        .andWhere('recurring_task.projectId = :projectId', { projectId })
        .getRawAndEntities();

      const enriched: RecurringTaskWithExcuseData[] = recurringTasks.entities.map((recurringTask) => {
        const raw = recurringTasks.raw.find(r => r.recurring_task_id === recurringTask.id);

        return {
          ...recurringTask,
          completed: this.isRecurringTaskCompleted(recurringTask, owner.timezone),
          dueDate: this.getRecurringTaskDueDate(recurringTask, dayjs().utc().toISOString(), owner.timezone).toISOString(),
          excused: raw?.recurring_task_excused ?? false,
          excuseExpiresAt: raw?.recurring_task_excuse_expires_at ?? null,
        }
      });

      return enriched;
    } else {
      throw new NotFoundException('Cannot find recurring tasks! Project does not exist!');
    }
  }

  async createRecurringTask(owner: TaskManagerUser, recurringTaskData: Partial<RecurringTask>): Promise<RecurringTaskWithExcuseData> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (recurringTaskData.interval === 'daily' && !recurringTaskData.selectedDays) {
      throw new NotFoundException('Cannot create recurring task! Must have some active days!');
    }

    if (user) {
      let parentTaskProjectId = null;

      if (recurringTaskData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: recurringTaskData.parentTaskId });

        if (parentTask) {
          recurringTaskData.parentTask = parentTask;
          delete recurringTaskData.parentTaskId;

          parentTaskProjectId = parentTask.projectId;
        } else {
          throw new NotFoundException('Cannot create recurring task! Parent recurring task does not exist!');
        }
      }

      if (recurringTaskData.projectId) {
        if (parentTaskProjectId && parentTaskProjectId !== recurringTaskData.projectId) {
          throw new ForbiddenException('Cannot create recurring task! Task project does not match parent!');
        }

        const project: Project = await this.projectRepository.findOneBy({ id: recurringTaskData.projectId });

        if (project) {
          recurringTaskData.project = project;
          delete recurringTaskData.projectId;
        } else {
          throw new NotFoundException('Cannot create recurring task! Project does not exist!');
        }
      }

      recurringTaskData.createdDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
      const recurringTaskToBeSaved: RecurringTask = this.recurringTasksRepository.create({ ...recurringTaskData, owner: user });

      const savedRecurringTask = await this.recurringTasksRepository.save(recurringTaskToBeSaved);
      delete savedRecurringTask.owner;

      const createdRecurringTask: RecurringTaskWithExcuseData = {
        ...savedRecurringTask,
        completed: false,
        dueDate: this.getRecurringTaskDueDate(savedRecurringTask, dayjs().utc().toISOString(), owner.timezone).toISOString(),
        excused: false,
        excuseExpiresAt: null,
      };

      return createdRecurringTask;
    } else {
      throw new NotFoundException('Cannot create recurring task! User does not exist!');
    }
  }

  async updateRecurringTask(owner: TaskManagerUser, id: number, updateData: Partial<RecurringTask>): Promise<RecurringTaskWithExcuseData> {
    if (updateData.interval === 'daily' && updateData.selectedDays?.length === 0) {
      throw new NotFoundException('Cannot update recurring task! Must have some active days!');
    }

    const recurringTaskToBeUpdated: RecurringTask = await this.recurringTasksRepository.findOne({
      where: { id, owner: { id: owner.id } },
      relations: ['completions']
    });

    let parentTaskProjectId = null;
    if (recurringTaskToBeUpdated) {
      // update parent
      if (updateData.parentTaskId) {
        const parentRecurringTask: Task = await this.tasksRepository.findOneBy({ id: updateData.parentTaskId });

        if (parentRecurringTask) {
          updateData.parentTask = parentRecurringTask;
          delete updateData.parentTaskId;

          parentTaskProjectId = parentRecurringTask.projectId;
        } else {
          throw new NotFoundException('Cannot update recurring task! Parent task does not exist!');
        }
      }
      
      // update project
      if (updateData.projectId) {
        if (parentTaskProjectId && parentTaskProjectId !== updateData.projectId) {
          throw new ForbiddenException('Cannot update recurring task! Task project does not match parent!');
        }

        const project: Project = await this.projectRepository.findOneBy({ id: updateData.projectId });

        if (project) {
          updateData.project = project;
          delete updateData.projectId;
        } else {
          throw new NotFoundException('Cannot update recurring task! Project does not exist!');
        }
      }

      // update interval
      if (updateData.interval !== recurringTaskToBeUpdated.interval
        && updateData.interval !== 'daily') {
        // if interval is not daily, set selectedDays to null
        updateData.selectedDays = null;
      }

      updateData.updatedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
      Object.assign(recurringTaskToBeUpdated, updateData); // update the existing task object locally
      
      const savedRecurringTask: RecurringTask = await this.recurringTasksRepository.save(recurringTaskToBeUpdated);
      const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, savedRecurringTask.id);
      return updatedRecurringTask;
    } else {
      throw new NotFoundException('Task not found!');
    }
  }

  async completeRecurringTask(owner: TaskManagerUser, id: number, completionData: CompleteRecurringTaskDto): Promise<RecurringTaskWithExcuseData> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      const recurringTask = await this.recurringTasksRepository.findOneBy({ id });

      if (recurringTask) {
        // need to check if a completion already exists
        const preSaveCompletionData = {
          recurringTask: recurringTask,
          owner: user,
          completedDate: dayjs.utc(completionData.date).set('millisecond', 0).toISOString()
        };

        const existingCompletion = await this.recurringTaskCompletionsRepository.findOne({
          where: preSaveCompletionData
        });

        if (existingCompletion) { throw new ForbiddenException('Task already completed for this interval!'); }

        const completionToBeSaved: RecurringTaskCompletion = this.recurringTaskCompletionsRepository.create(preSaveCompletionData);
        const savedCompletion = await this.recurringTaskCompletionsRepository.save(completionToBeSaved);

        if (savedCompletion) {
          const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, id);

          return updatedRecurringTask;
        } else {
          throw new InternalServerErrorException('Unable to complete recurring task!');
        }
      } else {
        throw new NotFoundException('Task not found!');
      }
    } else {
      throw new NotFoundException('Cannot complete recurring task! User does not exist!');
    }
  }

  async permanentlyCompleteRecurringTask(owner: TaskManagerUser, id: number, completionData: CompleteRecurringTaskDto): Promise<RecurringTaskWithExcuseData> {
    // check task is not already complete for this interval
    const existingCompletion = await this.recurringTaskCompletionsRepository.find({
      where: {
        owner: { id: owner.id },
        recurringTask: { id },
        completedDate: completionData.date
      }
    });

    let fetchedRecurringTask: RecurringTask;
    if (!existingCompletion) {
      fetchedRecurringTask = await this.completeRecurringTask(owner, id, completionData); // create a completion entry
    } else {
      fetchedRecurringTask = await this.recurringTasksRepository.findOne({
        where: {
          id,
          owner: { id: owner.id },
        },
        relations: ['completions']
      });
    }
    const savedRecurringTask = await this.recurringTasksRepository.save({
      ...fetchedRecurringTask,
      permanentlyCompleted: true, // mark recurring task as permanently completed
    });

    if (savedRecurringTask) {
      const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, id);
      return updatedRecurringTask;
    } else {
      throw new InternalServerErrorException('Unable to permanently complete task!');
    }
  }

  async uncompleteRecurringTask(owner: TaskManagerUser, id: number): Promise<RecurringTaskWithExcuseData> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    if (!user) {
      throw new NotFoundException('Cannot uncomplete recurring task! User does not exist!');
    }

    const recurringTask = await this.recurringTasksRepository.findOne({
      where: { id },
      relations: ['completions'],
    });

    if (!recurringTask) {
      throw new NotFoundException('Task not found!');
    }

    const nowLocal = dayjs().tz(owner.timezone).startOf('day').utc();
    const startDate: Dayjs = dayjs(recurringTask.startDate);
    let intervalStart: dayjs.Dayjs;

    if (recurringTask.interval === 'daily') {
      const daysPassed = nowLocal.diff(startDate, 'day');
      intervalStart = startDate.add(daysPassed, 'day').startOf('day');
    } else if(recurringTask.interval === 'weekly') {
      const weeksPassed = nowLocal.diff(startDate.add(1, 'day'), 'week');
      const dateOfEndOfLastInterval = startDate.add(weeksPassed, 'week');
      intervalStart = dateOfEndOfLastInterval;
    } else if(recurringTask.interval === 'fortnightly') {
      const weeksPassed = nowLocal.diff(startDate.add(1, 'day'), 'week');
      const fortnightsPassed = Math.floor(weeksPassed / 2);
      const dateOfEndOfLastInterval = startDate.add(fortnightsPassed*2, 'week');
      intervalStart = dateOfEndOfLastInterval;
    } else if(recurringTask.interval === 'monthly') {
      const monthsPassed = nowLocal.diff(startDate.add(1, 'day'), 'month');
      const dateOfEndOfLastInterval = startDate.add(monthsPassed, 'month');
      intervalStart = dateOfEndOfLastInterval;
    } else if(recurringTask.interval === 'yearly') {
      const yearsPassed = nowLocal.diff(startDate.add(1, 'day'), 'year');
      const dateOfEndOfLastInterval = startDate.add(yearsPassed, 'year');
      intervalStart = dateOfEndOfLastInterval;
    } else {
      throw new Error(`Unsupported interval: ${recurringTask.interval}`);
    }

    // Find the matching completion
    const completion = recurringTask.completions.find(c => {
      const completedDate = dayjs.utc(c.completedDate);
      return (
        completedDate.isSame(intervalStart) ||
        (completedDate.isAfter(intervalStart) && completedDate.isBefore(nowLocal.add(1, 'day')))
      );
    });

    if (!completion) {
      throw new NotFoundException('No completion found in current interval to uncomplete.');
    }

    await this.recurringTaskCompletionsRepository.delete(completion.id);

    const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, id);
    return updatedRecurringTask;
  }

  async permanentlyUncompleteRecurringTask(owner: TaskManagerUser, id: number): Promise<RecurringTaskWithExcuseData> {
    let populatedRecurringTask: RecurringTask;
    try {
      // if there is no completion entry, an error will be thrown
      populatedRecurringTask = await this.uncompleteRecurringTask(owner, id);
    } catch {
      populatedRecurringTask = await this.recurringTasksRepository.findOne({
        where: {
          id,
          owner: { id: owner.id }
        },
      });
    }

    const savedRecurringTask = await this.recurringTasksRepository.save({
      ...populatedRecurringTask,
      permanentlyCompleted: false, // remove permanent completion label
    });

    if (savedRecurringTask) {
      const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, id);
      return updatedRecurringTask;
    } else {
      throw new InternalServerErrorException('Unable to permanently uncomplete recurring task!');
    }
  }

  async deleteRecurringTask(owner: TaskManagerUser, id: number): Promise<DeleteResult> {
    const recurringTask: RecurringTask = await this.recurringTasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (recurringTask) {
      const result: DeleteResult = await this.recurringTasksRepository.delete({ id, owner: { id: owner.id } });

      return result;
    } else {
      throw new NotFoundException('Task not found!');
    }
  }
}