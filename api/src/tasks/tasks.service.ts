import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, In, IsNull, Repository, SelectQueryBuilder } from 'typeorm';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { TasksGateway } from './tasks.gateway';
import { EventsGateway } from '../events/events.gateway';
import { RecurringTasksGateway } from '../recurringTasks/recurringTasks.gatway';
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

  /*
    * Base query for an owner's tasks with their mini tasks. Subtask ids and excuse data
    * are loaded separately in attachSubtasksAndExcuses() so the result doesn't multiply
    * into one row per (subtask x mini task) combination.
    */
  private createOwnerTasksQuery(owner: TaskManagerUser): SelectQueryBuilder<Task> {
    return this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.miniTasks', 'mini_task')
      .where('task.ownerId = :ownerId', { ownerId: owner.id });
  }

  /*
    * Adds subtask stubs (id, parentTaskId, completed) and the current excuse state to each task.
    * Two queries total, regardless of how many tasks are passed in.
    */
  private async attachSubtasksAndExcuses(tasks: Task[]): Promise<TaskWithExcuseData[]> {
    if (tasks.length === 0) return [];

    const taskIds: number[] = tasks.map((task) => task.id);

    const subtasks: Task[] = await this.tasksRepository.find({
      select: { id: true, parentTaskId: true, completed: true },
      where: { parentTaskId: In(taskIds) },
    });

    // latest active excuse per task
    const activeExcuses: { taskId: number; expiresAt: string }[] = await this.tasksRepository.query(`
      SELECT DISTINCT ON (te."taskId")
        te."taskId" AS "taskId",
        (te."date" + te."duration"::interval) AS "expiresAt"
      FROM task_excuse te
      WHERE te."taskId" = ANY($1)
        AND te."date" <= NOW()
        AND (te."date" + te."duration"::interval) > NOW()
      ORDER BY te."taskId", te."date" DESC
    `, [taskIds]);

    const subtasksByParentId = new Map<number, Task[]>();
    for (const subtask of subtasks) {
      const siblings = subtasksByParentId.get(subtask.parentTaskId) ?? [];
      siblings.push(subtask);
      subtasksByParentId.set(subtask.parentTaskId, siblings);
    }

    const excuseExpiryByTaskId = new Map<number, string>(
      activeExcuses.map((excuse) => [excuse.taskId, excuse.expiresAt]),
    );

    return tasks.map((task) => ({
      ...task,
      subtasks: subtasksByParentId.get(task.id) ?? [],
      excused: excuseExpiryByTaskId.has(task.id),
      excuseExpiresAt: excuseExpiryByTaskId.get(task.id) ?? null,
    }));
  }

  private async getTasks(owner: TaskManagerUser): Promise<Task[]> {
    // only the columns needed to walk the task tree, rather than every task's full row
    return this.tasksRepository.find({
      select: { id: true, parentTaskId: true, projectId: true },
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
      completedSubtaskIds: subtasks.filter(subtask => subtask.completed).map(subtask => subtask.id),
    };
  }

  /*
    * @param completed optionally only return completed (true) or uncompleted (false) tasks
    */
  async getTasksWithSubtasks(owner: TaskManagerUser, completed?: boolean): Promise<TaskWithExcuseData[]> {
    const query = this.createOwnerTasksQuery(owner);

    if (completed !== undefined) {
      query.andWhere('task.completed = :completed', { completed });
    }

    const tasks: Task[] = await query
      .orderBy('task.dueDate', 'ASC')
      .getMany();

    return this.attachSubtasksAndExcuses(tasks);
  }

  async getTasksWithDueDateWithSubtasks(owner: TaskManagerUser): Promise<TaskWithExcuseData[]> {
    const tasks: Task[] = await this.createOwnerTasksQuery(owner)
      .andWhere('task.dueDate IS NOT NULL')
      .orderBy('task.dueDate', 'ASC')
      .getMany();

    return this.attachSubtasksAndExcuses(tasks);
  }

  private async assertProjectExists(projectId: number): Promise<void> {
    const projectExists: boolean = await this.projectRepository.existsBy({ id: projectId });

    if (!projectExists) {
      throw new NotFoundException('Cannot find tasks! Project does not exist!');
    }
  }

  /*
    * @param completed optionally only return completed (true) or uncompleted (false) tasks
    */
  async getTasksByProjectWithSubtasks(owner: TaskManagerUser, projectId: number, completed?: boolean): Promise<TaskWithExcuseData[]> {
    await this.assertProjectExists(projectId);

    const query = this.createOwnerTasksQuery(owner)
      .andWhere('task.projectId = :projectId', { projectId });

    if (completed !== undefined) {
      query.andWhere('task.completed = :completed', { completed });
    }

    const tasks: Task[] = await query
      .orderBy('task.dueDate', 'ASC')
      .getMany();

    return this.attachSubtasksAndExcuses(tasks);
  }

  /*
    * Completed tasks directly under a parent task (or at the top level of the project when
    * parentTaskId is null). Used to lazy load completed tasks one level at a time.
    */
  async getCompletedTasksByProjectAndParent(owner: TaskManagerUser, projectId: number, parentTaskId: number | null): Promise<TaskWithExcuseData[]> {
    await this.assertProjectExists(projectId);

    const query = this.createOwnerTasksQuery(owner)
      .andWhere('task.projectId = :projectId', { projectId })
      .andWhere('task.completed = true');

    if (parentTaskId === null) {
      query.andWhere('task.parentTaskId IS NULL');
    } else {
      query.andWhere('task.parentTaskId = :parentTaskId', { parentTaskId });
    }

    const tasks: Task[] = await query
      .orderBy('task.dueDate', 'ASC')
      .getMany();

    return this.attachSubtasksAndExcuses(tasks);
  }

  /*
    * Ids of the completed top level tasks of a project. Nested levels don't need this
    * since every task already carries its completedSubtaskIds.
    */
  async getCompletedRootTaskIdsByProject(owner: TaskManagerUser, projectId: number): Promise<number[]> {
    await this.assertProjectExists(projectId);

    const tasks: Task[] = await this.tasksRepository.find({
      select: { id: true },
      where: {
        owner: { id: owner.id },
        projectId,
        parentTaskId: IsNull(),
        completed: true,
      },
    });

    return tasks.map((task) => task.id);
  }

  async getTaskByIdWithSubtasks(owner: TaskManagerUser, taskId: number): Promise<TaskWithExcuseData> {
    const task: Task | null = await this.createOwnerTasksQuery(owner)
      .andWhere('task.id = :id', { id: taskId })
      .getOne();

    if (!task) {
      throw new NotFoundException('Cannot find task!');
    }

    const [ enrichedTask ] = await this.attachSubtasksAndExcuses([ task ]);
    return enrichedTask;
  }

  async getTaskById(owner: TaskManagerUser, taskId: number): Promise<TaskWithExcuseData> {
    return this.getTaskByIdWithSubtasks(owner, taskId);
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
          // keep parentTaskId set too: the circular dependency check below walks parentTaskId,
          // and without it the check saw the old parent and let cycles through
          updateData.parentTaskId = parentTask.id;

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

  private async updateSubtasksProject(owner: TaskManagerUser, currentTask: Task, allTasksOfOwner: Task[], visitedTaskIds: Set<number> = new Set()): Promise<void> {
    // guard against looping forever if the data already contains a parent/child cycle
    if (visitedTaskIds.has(currentTask.id)) return;
    visitedTaskIds.add(currentTask.id);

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
      await this.updateSubtasksProject(owner, subtask, allTasksOfOwner, visitedTaskIds);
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