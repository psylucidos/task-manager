import { ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { RecurringTask, RecurringTaskCompletion } from './recurringTask.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
import { Task } from '../tasks/task.entity';
import { CompleteRecurringTaskDto, RecurringTaskWithExcuseData } from './recurringTasks.dtos';
import { RecurringTasksGateway } from './recurringTasks.gatway';

type Interval = 'daily' | 'weekly' | 'monthly' | 'yearly';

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
    private readonly recurringTaskGateway: RecurringTasksGateway,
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

  isRecurringTaskCompleted(task: RecurringTask, userTimezone: string, limitingTime?: string): boolean {
    const nowLocal: Dayjs = limitingTime
      ? dayjs.utc(limitingTime).tz(userTimezone)
      : dayjs.utc().tz(userTimezone);
    const startDate: Dayjs = dayjs.utc(task.startDate).tz(userTimezone);

    if (!task.completions || task.completions.length === 0) {
      return false;
    }

    // check for any early completion before or on startDate (counts for first interval)
    const hasEarlyCompletion = task.completions.some(c => {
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

    switch (task.interval) {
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
        throw new Error(`Unsupported interval: ${task.interval}`);
      }
    }

    if (limitingTime) {
      intervalEnd = dayjs.utc(limitingTime);
    }
    
    // check for any completion within the current interval
    if (task.completions) {
      return task.completions.some(c => {
        const completedDate = dayjs.utc(c.completedDate).tz(userTimezone);
        return completedDate.isBetween(intervalStart, intervalEnd, null, '[]'); // inclusive
      });
    }

    return false;
  }

  getRecurringTaskDueDate(task: RecurringTask, time: string, userTimezone: string): Dayjs {
    const now = dayjs.utc(time).tz(userTimezone).startOf('day');
    let dueDate = dayjs.utc(task.startDate).tz(userTimezone);
  
    const unitMap: Record<Interval, dayjs.ManipulateType> = {
      daily: 'day',
      weekly: 'week',
      monthly: 'month',
      yearly: 'year',
    };
  
    const intervalUnit = unitMap[task.interval];
  
    while (dueDate.isBefore(now)) {
      dueDate = dueDate.add(1, intervalUnit);
    }
  
    return dueDate;
  }

  async getRecurringTasks(owner: TaskManagerUser): Promise<RecurringTaskWithExcuseData[]> {
    const tasks = await this.createRecurringTasksWithExcuseDataQuery()
      .where('recurring_task.ownerId = :ownerId', { ownerId: owner.id })
      .getRawAndEntities();

    const enriched: RecurringTaskWithExcuseData[] = tasks.entities.map((task) => {
      const raw = tasks.raw.find(r => r.recurring_task_id === task.id);

      return {
        ...task,
        excused: raw?.recurring_task_excused ?? false,
        excuseExpiresAt: raw?.recurring_task_excuse_expires_at ?? null,
      }
    });;

    return enriched;
  }

  async getRecurringTaskById(owner: TaskManagerUser, taskId: number): Promise<RecurringTaskWithExcuseData> {
    const tasks = await this.createRecurringTasksWithExcuseDataQuery()
      .where('recurring_task.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('recurring_task.id = :id', { id: taskId })
      .getRawAndEntities();

    const enriched: RecurringTaskWithExcuseData[] = tasks.entities.map((task) => {
      const raw = tasks.raw.find(r => r.recurring_task_id === task.id);

      return {
        ...task,
        excused: raw?.recurring_task_excused ?? false,
        excuseExpiresAt: raw?.recurring_task_excuse_expires_at ?? null,
      }
    });;

    if (enriched[0]) {
      return enriched[0];
    } else {
      throw new NotFoundException('Cannot find task!');
    }
  }

  async getRecurringTasksByProject(owner: TaskManagerUser, projectId: number): Promise<RecurringTaskWithExcuseData[]> {
    const project: Project = await this.projectRepository.findOneBy({ id: projectId });

    if (project) {
      const tasks = await this.createRecurringTasksWithExcuseDataQuery()
        .where('recurring_task.ownerId = :ownerId', { ownerId: owner.id })
        .andWhere('recurring_task.projectId = :projectId', { projectId })
        .getRawAndEntities();

      const enriched: RecurringTaskWithExcuseData[] = tasks.entities.map((task) => {
        const raw = tasks.raw.find(r => r.recurring_task_id === task.id);

        return {
          ...task,
          excused: raw?.recurring_task_excused ?? false,
          excuseExpiresAt: raw?.recurring_task_excuse_expires_at ?? null,
        }
      });

      return enriched;
    } else {
      throw new NotFoundException('Cannot find tasks! Project does not exist!');
    }
  }

  async createRecurringTask(owner: TaskManagerUser, taskData: Partial<RecurringTask>): Promise<RecurringTaskWithExcuseData> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      let parentTaskProjectId = null;

      if (taskData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: taskData.parentTaskId });

        if (parentTask) {
          taskData.parentTask = parentTask;
          delete taskData.parentTaskId;

          parentTaskProjectId = parentTask.projectId;
        } else {
          throw new NotFoundException('Cannot create task! Parent task does not exist!');
        }
      }

      if (taskData.projectId) {
        if (parentTaskProjectId && parentTaskProjectId !== taskData.projectId) {
          throw new ForbiddenException('Cannot create task! Task project does not match parent!');
        }

        const project: Project = await this.projectRepository.findOneBy({ id: taskData.projectId });

        if (project) {
          taskData.project = project;
          delete taskData.projectId;
        } else {
          throw new NotFoundException('Cannot create task! Project does not exist!');
        }
      }

      taskData.createdDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
      const taskToBeSaved: RecurringTask = this.recurringTasksRepository.create({ ...taskData, owner: user });

      const savedTask = await this.recurringTasksRepository.save(taskToBeSaved);
      delete savedTask.owner;

      const createdTask: RecurringTaskWithExcuseData = {
        ...savedTask,
        excused: false,
        excuseExpiresAt: null,
      };

      this.recurringTaskGateway.broadcastRecurringTaskCreated(owner, createdTask);
      return createdTask;
    } else {
      throw new NotFoundException('Cannot create task! User does not exist!');
    }
  }

  async updateRecurringTask(owner: TaskManagerUser, id: number, updateData: Partial<Task>): Promise<RecurringTaskWithExcuseData> {
    const taskToBeUpdated: RecurringTask = await this.recurringTasksRepository.findOne({
      where: { id, owner: { id: owner.id } },
      relations: ['completions']
    });

    let parentTaskProjectId = null;
    if (taskToBeUpdated) {
      // update parent
      if (updateData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: updateData.parentTaskId });

        if (parentTask) {
          updateData.parentTask = parentTask;
          delete updateData.parentTaskId;

          parentTaskProjectId = parentTask.projectId;
        } else {
          throw new NotFoundException('Cannot update task! Parent task does not exist!');
        }
      }
      
      // update project
      if (updateData.projectId) {
        if (parentTaskProjectId && parentTaskProjectId !== updateData.projectId) {
          throw new ForbiddenException('Cannot update task! Task project does not match parent!');
        }

        const project: Project = await this.projectRepository.findOneBy({ id: updateData.projectId });

        if (project) {
          updateData.project = project;
          delete updateData.projectId;
        } else {
          throw new NotFoundException('Cannot update task! Project does not exist!');
        }
      }

      updateData.updatedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
      Object.assign(taskToBeUpdated, updateData); // update the existing task object locally
      
      const savedTask: RecurringTask = await this.recurringTasksRepository.save(taskToBeUpdated);
      const updatedTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, savedTask.id);
      this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, updatedTask);
      return updatedTask;
    } else {
      throw new NotFoundException('Task not found!');
    }
  }

  async completeRecurringTask(owner: TaskManagerUser, taskId: number, completionData: CompleteRecurringTaskDto): Promise<RecurringTaskWithExcuseData> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      const recurringTask = await this.recurringTasksRepository.findOneBy({ id: taskId });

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
          const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, taskId);

          this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, updatedRecurringTask);
          return updatedRecurringTask;
        } else {
          throw new InternalServerErrorException('Unable to complete task!');
        }
      } else {
        throw new NotFoundException('Task not found!');
      }
    } else {
      throw new NotFoundException('Cannot complete task! User does not exist!');
    }
  }

  async permanentlyCompleteRecurringTask(owner: TaskManagerUser, taskId: number, completionData: CompleteRecurringTaskDto): Promise<RecurringTaskWithExcuseData> {
    // check task is not already complete for this interval
    const existingCompletion = await this.recurringTaskCompletionsRepository.find({
      where: {
        owner: { id: owner.id },
        recurringTask: { id: taskId },
        completedDate: completionData.date
      }
    });

    let fetchedRecurringTask: RecurringTask;
    if (!existingCompletion) {
      fetchedRecurringTask = await this.completeRecurringTask(owner, taskId, completionData); // create a completion entry
    } else {
      fetchedRecurringTask = await this.recurringTasksRepository.findOne({
        where: {
          id: taskId,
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
      const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, taskId);
      this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, updatedRecurringTask);
      return updatedRecurringTask;
    } else {
      throw new InternalServerErrorException('Unable to permanently complete task!');
    }
  }

  async uncompleteRecurringTask(owner: TaskManagerUser, taskId: number): Promise<RecurringTaskWithExcuseData> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    if (!user) {
      throw new NotFoundException('Cannot uncomplete task! User does not exist!');
    }

    const recurringTask = await this.recurringTasksRepository.findOne({
      where: { id: taskId },
      relations: ['completions'],
    });

    if (!recurringTask) {
      throw new NotFoundException('Task not found!');
    }

    const now = dayjs().tz(owner.timezone).startOf('day').utc();
    let intervalStart: dayjs.Dayjs;

    switch (recurringTask.interval) {
      case 'daily':
        intervalStart = now.startOf('day');
        break;
      case 'weekly':
        intervalStart = now.startOf('week');
        break;
      case 'monthly':
        intervalStart = now.startOf('month');
        break;
      case 'yearly':
        intervalStart = now.startOf('year');
        break;
      default:
        throw new Error(`Unsupported interval: ${recurringTask.interval}`);
    }

    // Find the matching completion
    const completion = recurringTask.completions.find(c => {
      const completedDate = dayjs.utc(c.completedDate);
      return (
        completedDate.isSame(intervalStart) ||
        (completedDate.isAfter(intervalStart) && completedDate.isBefore(now.add(1, 'day')))
      );
    });

    if (!completion) {
      throw new NotFoundException('No completion found in current interval to uncomplete.');
    }

    await this.recurringTaskCompletionsRepository.delete(completion.id);

    const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, taskId);

    this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, updatedRecurringTask);
    return updatedRecurringTask;
  }

  async permanentlyUncompleteRecurringTask(owner: TaskManagerUser, taskId: number): Promise<RecurringTaskWithExcuseData> {
    let populatedRecurringTask: RecurringTask;
    try {
      // if there is no completion entry, an error will be thrown
      populatedRecurringTask = await this.uncompleteRecurringTask(owner, taskId);
    } catch {
      populatedRecurringTask = await this.recurringTasksRepository.findOne({
        where: {
          id: taskId,
          owner: { id: owner.id }
        },
      });
    }

    const savedRecurringTask = await this.recurringTasksRepository.save({
      ...populatedRecurringTask,
      permanentlyCompleted: false, // remove permanent completion label
    });

    if (savedRecurringTask) {
      const updatedRecurringTask: RecurringTaskWithExcuseData = await this.getRecurringTaskById(owner, taskId);

      this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, updatedRecurringTask);
      return updatedRecurringTask;
    } else {
      throw new InternalServerErrorException('Unable to permanently uncomplete task!');
    }
  }

  async deleteRecurringTask(owner: TaskManagerUser, id: number): Promise<Object> {
    const task: RecurringTask = await this.recurringTasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      const result = await this.recurringTasksRepository.delete({ id, owner: { id: owner.id } });
      if (result.affected) {
        this.recurringTaskGateway.broadcastRecurringTaskDeleted(owner, id);
      }
      return result;
    } else {
      throw new NotFoundException('Task not found!');
    }
  }
}