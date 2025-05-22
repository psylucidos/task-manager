import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { NormalizedTask } from './tasks.dtos';
import { Category } from '../categories/category.entity';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { TasksGateway } from './tasks.gateway';
import { EventsGateway } from 'src/events/events.gateway';
import { RecurringTasksGateway } from 'src/recurringTasks/recurringTasks.gatway';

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
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    private readonly tasksGateway: TasksGateway,
    private readonly eventsGateway: EventsGateway,
    private readonly recurringTasksGateway: RecurringTasksGateway,
  ) {}

  private normalizeTask(task: Task): NormalizedTask {
    const { subtasks, ...taskWithoutSubtasks } = task;
    return {
      ...taskWithoutSubtasks,
      subtaskIds: subtasks.map(subtask => subtask.id),
    };
  }

  private async getTasks(owner: TaskManagerUser): Promise<Task[]> {
    return this.tasksRepository.find({
      where: {
        owner: { id: owner.id }
      }
    });
  }

  async createTaskNormalized(owner: TaskManagerUser, taskData: Partial<Task>): Promise<NormalizedTask> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      let parentTaskCategoryId = null;

      if (taskData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: taskData.parentTaskId });

        if (parentTask) {
          taskData.parentTask = parentTask;
          delete taskData.parentTaskId;

          parentTaskCategoryId = parentTask.categoryId;
        } else {
          throw new NotFoundException('Cannot create task! Parent task does not exist!');
        }
      }

      if (taskData.categoryId) {
        if (parentTaskCategoryId && parentTaskCategoryId !== taskData.categoryId) {
          throw new ForbiddenException('Cannot create task! Task category does not match parent!');
        }

        const category: Category = await this.categoryRepository.findOneBy({ id: taskData.categoryId });

        if (category) {
          taskData.category = category;
          delete taskData.categoryId;
        } else {
          throw new NotFoundException('Cannot create task! Category does not exist!');
        }
      }

      const taskToBeSaved: Task = this.tasksRepository.create({ ...taskData, owner: user });
  
      const allTasksOfOwner: Task[] = await this.getTasks(owner);
      const dependencyIsCircular: Boolean = await this.checkIfDependencyCircular(taskToBeSaved, allTasksOfOwner); // maybe we dont need to check this
  
      if (!dependencyIsCircular) {
        const savedTask = await this.tasksRepository.save(taskToBeSaved);
        const savedTaskWithSubtasksPopulated = await this.tasksRepository.findOne({
          where: { id: savedTask.id },
          relations: [ 'subtasks', 'category' ] // ensure to populate category so it is usable frontend
        });
        const normalizedTask = this.normalizeTask(savedTaskWithSubtasksPopulated);
        this.tasksGateway.broadcastTaskCreated(normalizedTask);
        return normalizedTask;
      } else {
        throw new ForbiddenException('Cannot create task! Circular dependency detected!');
      }
    } else {
      throw new NotFoundException('Cannot create task! User does not exist!');
    }
  }

  async getTasksNormalized(owner: TaskManagerUser): Promise<NormalizedTask[]> {
    const tasks: Task[] = await this.tasksRepository.find({
      where: { owner: { id: owner.id } },
      relations: ['subtasks', 'category'],
      order: {
        dueDate: 'ASC'
      }
    });
  
    return tasks.map(task => this.normalizeTask(task)) as NormalizedTask[];
  }

  async getTasksNormalizedByCategory(owner: TaskManagerUser, categoryId: number): Promise<NormalizedTask[]> {
    const category: Category = await this.categoryRepository.findOneBy({ id: categoryId });

    if (category) {
      const tasks: Task[] = await this.tasksRepository.find({
        where: { owner: { id: owner.id }, categoryId: categoryId },
        relations: ['subtasks', 'category'],
        order: {
          dueDate: 'ASC'
        }
      });
    
      return tasks.map(task => this.normalizeTask(task)) as NormalizedTask[];
    } else {
      throw new NotFoundException('Cannot find tasks! Category does not exist!');
    }
  }

  async getTaskByIdNormalized(owner: TaskManagerUser, taskId: number): Promise<NormalizedTask> {
    const task: Task = await this.tasksRepository.findOne({
      where: { owner: { id: owner.id }, id: taskId },
      relations: ['subtasks', 'category'],
    });

    if (task) {
      return this.normalizeTask(task);
    } else {
      throw new NotFoundException('Cannot find task!');
    }
  }

  async updateTaskNormalized(owner: TaskManagerUser, id: number, updateData: Partial<Task>): Promise<NormalizedTask> {
    const taskToBeUpdated: Task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } }, relations: ['subtasks'] });
    let parentTaskCategoryId = null;
    if (taskToBeUpdated) {
      // update parent
      if (updateData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: updateData.parentTaskId });

        if (parentTask) {
          updateData.parentTask = parentTask;
          delete updateData.parentTaskId;

          parentTaskCategoryId = parentTask.categoryId;
        } else {
          throw new NotFoundException('Cannot update task! Parent task does not exist!');
        }
      }
      
      // if there is a change in category
      if (updateData.categoryId && updateData.categoryId !== taskToBeUpdated.categoryId) {
        // if category is being removed
        if (updateData.categoryId === null) {
          updateData.category = null;
        } else {
          // if new category being set
          if (parentTaskCategoryId && parentTaskCategoryId !== updateData.categoryId) {
            throw new ForbiddenException('Cannot update task! Task category does not match parent!');
          }

          const category: Category = await this.categoryRepository.findOneBy({ id: updateData.categoryId });

          if (category) {
            updateData.category = category;
            delete updateData.categoryId;
          } else {
            throw new NotFoundException('Cannot update task! Category does not exist!');
          }
        }
      }

      // update completed column
      if (taskToBeUpdated.completed !== updateData?.completed) {
        if (updateData.completed) { // if task is being set to completed
          const allSubtasksCompleted: Boolean = taskToBeUpdated.subtasks.every(subtask => subtask.completed);
          if (!allSubtasksCompleted) {
            throw new ForbiddenException('Cannot complete task! All subtasks must be completed first!');
          }
        }
      }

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
        // ensure all subtasks share the same category
        await this.updateSubtasksCategory(updatedTask, allTasksOfOwner);
        const normalizedTask = this.normalizeTask(await this.tasksRepository.findOne({
          where: { id: updatedTask.id },
          relations: [ 'category', 'subtasks' ]
        }));
        this.tasksGateway.broadcastTaskUpdated(normalizedTask);
        return normalizedTask;
      }
    } else {
      throw new NotFoundException('Task not found!');
    }
  }

  private async updateSubtasksCategory(currentTask: Task, allTasksOfOwner: Task[]): Promise<void> {
    const subtasks: Task[] = allTasksOfOwner.filter((task) => task.parentTaskId === currentTask.id);

    // update child events and recurring tasks to reflect category change
    await this.eventsRepository.update({ parentTaskId: currentTask.id }, {
      categoryId: currentTask.categoryId
    });
    const updatedEvents: Event[] = await this.eventsRepository.find({
      where: {
        parentTaskId: currentTask.id
      },
      relations: [ 'category' ],
    });
    for (let i = 0; i < updatedEvents.length; i += 1) {
      let currentEvent = updatedEvents[i];
      this.eventsGateway.broadcastEventUpdated(currentEvent);
    }

    await this.recurringTasksRepository.update({ parentTaskId: currentTask.id }, {
      categoryId: currentTask.categoryId
    });
    const updatedRecurringTasks: RecurringTask[] = await this.recurringTasksRepository.find({
      where: {
        parentTaskId: currentTask.id
      },
      relations: [ 'category' ],
    });
    for (let i = 0; i < updatedRecurringTasks.length; i += 1) {
      let currentTask = updatedRecurringTasks[i];
      this.recurringTasksGateway.broadcastRecurringTaskUpdated(currentTask);
    }

    for (const subtask of subtasks) {
      if (subtask.categoryId !== currentTask.categoryId) {
        subtask.categoryId = currentTask.categoryId;
        await this.tasksRepository.save(subtask);
        const updatedTaskWithColumnsPopulated = await this.tasksRepository.findOne({
          where: {
            id: subtask.id 
          },
          relations: [ 'subtasks', 'category' ]
        });
        this.tasksGateway.broadcastTaskUpdated(this.normalizeTask(updatedTaskWithColumnsPopulated));
      }
      await this.updateSubtasksCategory(subtask, allTasksOfOwner);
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

  async deleteTask(owner: TaskManagerUser, id: number): Promise<Object> {
    const task: Task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      const result = await this.tasksRepository.delete({ id, owner: { id: owner.id } });
      if (result.affected) {
        this.tasksGateway.broadcastTaskDeleted(id);
      }
      return result;
    } else {
      throw new NotFoundException('Task not found!');
    }
  }
}