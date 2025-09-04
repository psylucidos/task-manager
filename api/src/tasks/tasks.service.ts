import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, Repository, SelectQueryBuilder } from 'typeorm';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { TasksGateway } from './tasks.gateway';
import { EventsGateway } from 'src/events/events.gateway';
import { RecurringTasksGateway } from 'src/recurringTasks/recurringTasks.gatway';
import { NormalizedTask, TaskWithExcuseData } from './tasks.dtos';
import dayjs from 'dayjs';


@Injectable()
export class NormalizedTasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(RecurringTask)
    private recurringTasksRepository: Repository<RecurringTask>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    private readonly tasksGateway: TasksGateway,
    private readonly eventsGateway: EventsGateway,
    private readonly recurringTasksGateway: RecurringTasksGateway,
  ) {}

  private createTasksWithExcuseDataQuery(): SelectQueryBuilder<Task> {
    return this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.subtasks', 'subtask')
      .leftJoinAndSelect('task.miniTasks', 'mini_task')
      .addSelect(`
        EXISTS (
          SELECT 1
          FROM task_excuse te
          WHERE te."taskId" = task.id
            AND te."date" <= NOW()
            AND (te."date" + te."duration"::interval) > NOW()
        )
      `, 'task_excused')
      .addSelect(`
        (
          SELECT (te."date" + te."duration"::interval)
          FROM task_excuse te
          WHERE te."taskId" = task.id
            AND te."date" <= NOW()
            AND (te."date" + te."duration"::interval) > NOW()
          ORDER BY te."date" DESC
          LIMIT 1
        )
      `, 'task_excuse_expires_at');
  }

  private async getTasks(owner: TaskManagerUser): Promise<Task[]> {
    return this.tasksRepository.find({
      where: {
        owner: { id: owner.id }
      }
    });
  }

  /*
    * converts a task to a normalized task
    * @param {Task with subtasks} task
    * @returns {NormalizedTask} task
    */
  normalizeTask(task: TaskWithExcuseData): NormalizedTask {
    const { subtasks, ...taskWithoutSubtasks } = task;
    return {
      ...taskWithoutSubtasks,
      subtaskIds: subtasks.map(subtask => subtask.id),
    };
  }

  async getTasksWithSubtasks(owner: TaskManagerUser): Promise<TaskWithExcuseData[]> {
    let tasks: any = await this.createTasksWithExcuseDataQuery()
      .andWhere('task.ownerId = :ownerId', { ownerId: owner.id })
      .orderBy('task.dueDate', 'ASC')
      .getRawAndEntities();

    const enriched: TaskWithExcuseData[] = tasks.entities.map((task) => {
      const raw = tasks.raw.find(r => r.task_id === task.id);

      return {
        ...task,
        excused: raw?.task_excused ?? false,
        excuseExpiresAt: raw?.task_excuse_expires_at ?? null,
      }
    });

    return enriched;
  }

  async getTasksWithDueDateWithSubtasks(owner: TaskManagerUser): Promise<TaskWithExcuseData[]> {
    const tasks = await this.createTasksWithExcuseDataQuery()
      .andWhere('task.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('task.dueDate IS NOT NULL')
      .orderBy('task.dueDate', 'ASC')
      .getRawAndEntities();

    const enriched: TaskWithExcuseData[] = tasks.entities.map((task) => {
      const raw = tasks.raw.find(r => r.task_id === task.id);

      return {
        ...task,
        excused: raw?.task_excused ?? false,
        excuseExpiresAt: raw?.task_excuse_expires_at ?? null,
      }
    });

    return enriched;
  }

  async getTasksByProjectWithSubtasks(owner: TaskManagerUser, projectId: number): Promise<TaskWithExcuseData[]> {
    const project: Project = await this.projectRepository.findOneBy({ id: projectId });

    if (project) {
      const tasks = await this.createTasksWithExcuseDataQuery()
        .where('task.projectId = :projectId', { projectId })
        .andWhere('task.ownerId = :ownerId', { ownerId: owner.id })
        .orderBy('task.dueDate', 'ASC')
        .getRawAndEntities();

      const enriched: TaskWithExcuseData[] = tasks.entities.map((task) => {
        const raw = tasks.raw.find(r => r.task_id === task.id);

        return {
          ...task,
          excused: raw?.task_excused ?? false,
          excuseExpiresAt: raw?.task_excuse_expires_at ?? null,
        }
      });

      return enriched;
    } else {
      throw new NotFoundException('Cannot find tasks! Project does not exist!');
    }
  }

  async getTaskByIdWithSubtasks(owner: TaskManagerUser, taskId: number): Promise<TaskWithExcuseData> {
    const tasks = await this.createTasksWithExcuseDataQuery()
      .andWhere('task.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('task.id = :id', { id: taskId })
      .getRawAndEntities();

    const enriched: TaskWithExcuseData[] = tasks.entities.map((task) => {
      const raw = tasks.raw.find(r => r.task_id === task.id);

      return {
        ...task,
        excused: raw?.task_excused ?? false,
        excuseExpiresAt: raw?.task_excuse_expires_at ?? null,
      }
    });

    if (enriched[0]) {
      return enriched[0];
    } else {
      throw new NotFoundException('Cannot find task!');
    }
  }

  async getTaskById(owner: TaskManagerUser, taskId: number): Promise<TaskWithExcuseData> {
    const tasks = await this.createTasksWithExcuseDataQuery()
      .andWhere('task.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('task.id = :id', { id: taskId })
      .orderBy('task.dueDate', 'ASC')
      .getRawAndEntities();

    const enriched: TaskWithExcuseData[] = tasks.entities.map((task) => {
      const raw = tasks.raw.find(r => r.task_id === task.id);

      return {
        ...task,
        excused: raw?.task_excused ?? false,
        excuseExpiresAt: raw?.task_excuse_expires_at ?? null,
      }
    });

    if (enriched[0]) {
      return enriched[0];
    } else {
      throw new NotFoundException('Cannot find task!');
    }
  }

  async createTask(owner: TaskManagerUser, taskData: Partial<Task>): Promise<TaskWithExcuseData> {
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

      const taskToBeSaved: Task = this.tasksRepository.create({ ...taskData, owner: user });
  
      const allTasksOfOwner: Task[] = await this.getTasks(owner);
      const dependencyIsCircular: Boolean = await this.checkIfDependencyCircular(taskToBeSaved, allTasksOfOwner);
  
      if (!dependencyIsCircular) {
        // fetching excuse data may not be needed as it is fetched later in the controller
        const savedTask: Task = await this.tasksRepository.save(taskToBeSaved);

        return {
          ...savedTask,
          excused: false,
          excuseExpiresAt: null,
        } as TaskWithExcuseData;
      } else {
        throw new ForbiddenException('Cannot create task! Circular dependency detected!');
      }
    } else {
      throw new NotFoundException('Cannot create task! User does not exist!');
    }
  }

  async updateTask(owner: TaskManagerUser, id: number, updateData: Partial<Task>): Promise<TaskWithExcuseData> {
    const taskToBeUpdated: Task = await this.tasksRepository.findOne({
      where: {
        id,
        owner: { id: owner.id }
      },
      relations: ['subtasks', 'miniTasks'],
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
      
      // if there is a change in project
      if (updateData.projectId && updateData.projectId !== taskToBeUpdated.projectId) {
        // if project is being removed
        if (updateData.projectId === null) {
          updateData.project = null;
        } else {
          // if new project being set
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
      }

      // update completed column
      if (taskToBeUpdated.completed !== updateData?.completed) {
        if (updateData.completed) { // if task is being set to completed
          const allSubtasksCompleted: Boolean = taskToBeUpdated.subtasks.every(subtask => subtask.completed);
          const allMiniTasksCompleted: Boolean = taskToBeUpdated.miniTasks.every(miniTask => miniTask.completed);
          if (!allSubtasksCompleted || !allMiniTasksCompleted) {
            throw new ForbiddenException('Cannot complete task! All subtasks must be completed first!');
          }
          updateData.completedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
        } else {
          updateData.completedDate = null;
        }
      }

      updateData.updatedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();

      Object.assign(taskToBeUpdated, updateData); // update the existing task object locally

      // check for circular dependency structure
      let allTasksOfOwner: Task[] = await this.getTasks(owner);
      const dependencyIsCircular: Boolean = await this.checkIfDependencyCircular(taskToBeUpdated, allTasksOfOwner);

      if (dependencyIsCircular) {
        throw new ForbiddenException('Cannot update task! Circular dependency detected!');
      } else {
        const updatedTask: Task = await this.tasksRepository.save(taskToBeUpdated);

        // make sure locally stored tasks are updated to reflect the change before point assignment
        allTasksOfOwner = allTasksOfOwner.map((task: Task) => {
          if (task.id === updatedTask.id) {
            return updatedTask;
          } else {
            return task;
          }
        });
        // ensure all subtasks share the same project
        await this.updateSubtasksProject(owner, updatedTask, allTasksOfOwner);

        return this.getTaskById(owner, taskToBeUpdated.id);
      }
    } else {
      throw new NotFoundException('Task not found!');
    }
  }

  private async updateSubtasksProject(owner: TaskManagerUser, currentTask: Task, allTasksOfOwner: Task[]): Promise<void> {
    const subtasks: Task[] = allTasksOfOwner.filter((task) => task.parentTaskId === currentTask.id);

    // update child events and recurring tasks to reflect project change
    await this.eventsRepository.update({
      owner: { id: owner.id },
      parentTaskId: currentTask.id,
    }, {
      projectId: currentTask.projectId,
      updatedDate: dayjs().tz(owner.timezone).startOf('day').toISOString()
    });
    const updatedEvents: Event[] = await this.eventsRepository.find({
      where: {
        owner: { id: owner.id },
        parentTaskId: currentTask.id
      },
    });
    for (let i = 0; i < updatedEvents.length; i += 1) {
      let currentEvent = updatedEvents[i];
      this.eventsGateway.broadcastEventUpdated(owner, currentEvent);
    }

    await this.recurringTasksRepository.update({
      owner: { id: owner.id },
      parentTaskId: currentTask.id,
    }, {
      projectId: currentTask.projectId,
      updatedDate: dayjs().tz(owner.timezone).startOf('day').toISOString()
    });
    const updatedRecurringTasks: RecurringTask[] = await this.recurringTasksRepository.find({
      where: {
        owner: { id: owner.id },
        parentTaskId: currentTask.id
      },
    });
    for (let i = 0; i < updatedRecurringTasks.length; i += 1) {
      let currentTask = updatedRecurringTasks[i];
      this.recurringTasksGateway.broadcastRecurringTaskUpdated(owner, currentTask);
    }

    for (const subtask of subtasks) {
      if (subtask.projectId !== currentTask.projectId) {
        subtask.projectId = currentTask.projectId;
        subtask.updatedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
        await this.tasksRepository.save(subtask);
        const updatedTaskWithColumnsPopulated: TaskWithExcuseData = await this.getTaskByIdWithSubtasks(owner, subtask.id);
        this.tasksGateway.broadcastTaskUpdated(owner, this.normalizeTask(updatedTaskWithColumnsPopulated));
      }
      await this.updateSubtasksProject(owner, subtask, allTasksOfOwner);
    }
  }

  private async checkIfDependencyCircular(currentTask: Task, allTasksOfOwner: Task[], genesisTask?: Task): Promise<Boolean> {
    // check to see if a genesis task has been passed, if not, set it to the current task
    genesisTask = genesisTask !== undefined ? genesisTask : currentTask;

    // check to see if task has a parent
    if (currentTask.parentTaskId) {
      const parentTask = allTasksOfOwner.find((task: Task) => task.id === currentTask.parentTaskId);

      // check to see if parent still exists
      if (parentTask) {
        // if the task's parent is the genesis task, its circular
        if (parentTask.id === genesisTask.id) {
          return true;
        } else {
          // if not, then check if the parent's parent (and so on) is the genesis task
          return this.checkIfDependencyCircular(parentTask, allTasksOfOwner, genesisTask);
        }
      } else {
        // the parent task no longer exists
        // TODO: maybe remove the dependency relationship when this is detected
        return false;
      }
    }

    return false;
  }

  async deleteTask(owner: TaskManagerUser, id: number): Promise<DeleteResult> {
    const task: Task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      const result: DeleteResult = await this.tasksRepository.delete({ id, owner: { id: owner.id } });
      
      return result;
    } else {
      throw new NotFoundException('Task not found!');
    }
  }
}