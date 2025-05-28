import { ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecurringTask, RecurringTaskCompletion } from './recurringTask.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
import { Task } from '../tasks/task.entity';
import { CompleteRecurringTaskDto } from './recurringTasks.dtos';
import { RecurringTasksGateway } from './recurringTasks.gatway';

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

  async getRecurringTasks(owner: TaskManagerUser): Promise<RecurringTask[]> {
    return this.recurringTasksRepository.find({
      where: {
        owner: { id: owner.id },
      },
      relations: ['completions']
    });
  }

  async getRecurringTaskById(owner: TaskManagerUser, taskId: number): Promise<RecurringTask> {
    const task: RecurringTask = await this.recurringTasksRepository.findOne({
      where: { owner: { id: owner.id }, id: taskId },
      relations: ['completions']
    });

    if (task) {
      return task;
    } else {
      throw new NotFoundException('Cannot find task!');
    }
  }

  async getRecurringTasksByProject(owner: TaskManagerUser, projectId: number): Promise<RecurringTask[]> {
    const project: Project = await this.projectRepository.findOneBy({ id: projectId });

    if (project) {
      const tasks: RecurringTask[] = await this.recurringTasksRepository.find({
        where: { owner: { id: owner.id }, projectId: projectId },
        relations: ['completions']
      });
    
      return tasks;
    } else {
      throw new NotFoundException('Cannot find tasks! Project does not exist!');
    }
  }

  async createRecurringTask(owner: TaskManagerUser, taskData: Partial<RecurringTask>): Promise<RecurringTask> {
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
      this.recurringTaskGateway.broadcastRecurringTaskCreated(owner, savedTask);
      return savedTask;
    } else {
      throw new NotFoundException('Cannot create task! User does not exist!');
    }
  }

  async updateRecurringTask(owner: TaskManagerUser, id: number, updateData: Partial<Task>): Promise<RecurringTask> {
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
      this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, savedTask);
      return savedTask;
    } else {
      throw new NotFoundException('Task not found!');
    }
  }

  async completeRecurringTask(owner: TaskManagerUser, taskId: number, completionData: CompleteRecurringTaskDto): Promise<RecurringTask> {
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
          const updartedRecurringTask = await this.recurringTasksRepository.findOne({
            where: { id: taskId },
            relations: ['completions']
          });

          this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, updartedRecurringTask);
          return updartedRecurringTask;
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

  async permanentlyCompleteRecurringTask(owner: TaskManagerUser, taskId: number, completionData: CompleteRecurringTaskDto): Promise<RecurringTask> {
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
      delete savedRecurringTask.owner;
      this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, savedRecurringTask);
      return savedRecurringTask;
    } else {
      throw new InternalServerErrorException('Unable to permanently complete task!');
    }
  }

  async uncompleteRecurringTask(owner: TaskManagerUser, taskId: number): Promise<RecurringTask> {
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

    // Refetch updated task if needed
    const updatedTask: RecurringTask = await this.recurringTasksRepository.findOne({
      where: { id: taskId },
      relations: ['completions'],
    });

    this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, updatedTask);
    return updatedTask;
  }

  async permanentlyUncompleteRecurringTask(owner: TaskManagerUser, taskId: number): Promise<RecurringTask> {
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
      delete savedRecurringTask.owner;
      this.recurringTaskGateway.broadcastRecurringTaskUpdated(owner, savedRecurringTask);
      return savedRecurringTask;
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