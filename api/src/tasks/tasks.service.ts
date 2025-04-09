import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';

const POINTINHERITANCE = 0.4; // 40%

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
  ) {}

  async createTask(taskData: Partial<Task>, owner: TaskManagerUser): Promise<Task> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      if (taskData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: taskData.parentTaskId });

        if (parentTask) {
          taskData.parentTask = parentTask;
          delete taskData.parentTaskId;
        } else {
          throw new ForbiddenException('Cannot create task! Parent task does not exist!');
        }
      }

      const task: Task = this.tasksRepository.create({ ...taskData, owner: user });
  
      const allTasksOfOwner: Task[] = await this.getTasks(owner);
      const dependencyIsCircular: Boolean = await this.checkIfDependencyCircular(task, allTasksOfOwner); // maybe we dont need to check this
  
      if (!dependencyIsCircular) {
        const createdTask: Task = await this.tasksRepository.save(task);
        return this.updatePointsAndSubtasksPoints(createdTask, allTasksOfOwner);
      } else {
        throw new ForbiddenException('Cannot create task! Circular dependency detected!');
      }
    } else {
      throw new ForbiddenException('Cannot create task! User does not exist!');
    }
  }

  async getUncompletedTasks(owner: TaskManagerUser): Promise<Task[]> {
    return this.tasksRepository.find({
      where: {
        owner: { id: owner.id },
        completed: false
      },
      order: { points: 'DESC' }
    });
  }

  async getTasks(owner: TaskManagerUser): Promise<Task[]> {
    return this.tasksRepository.find({
      where: {
        owner: { id: owner.id }
      }
    });
  }

  async getTaskTrees(owner: TaskManagerUser): Promise<Task[]> {
    return this.tasksRepository.manager.getTreeRepository(Task).findTrees();
  }

  async getCompletedTasks(owner: TaskManagerUser): Promise<Task[]> {
    return this.tasksRepository.find({
      where: {
        owner: { id: owner.id }, 
        completed: true
      }
    });
  }

  async getTaskById(owner: TaskManagerUser, taskId: number): Promise<Task> {
    const task: Task = await this.tasksRepository.findOne({ where: { owner: { id: owner.id }, id: taskId }});
    return task;
  }

  async getTaskWithMostPoints(owner: TaskManagerUser): Promise<Task> {
    return this.tasksRepository.findOne({
      where: { owner: { id: owner.id }, completed: false },
      order: { points: 'DESC' },
    });
  }

  async getTaskWithMostPointsFiltered(owner: TaskManagerUser, maxTime: number, maxEnergy: number): Promise<Task> {
    return this.tasksRepository.findOne({
      where: {
        owner: { id: owner.id },
        completed: false,
        time: LessThanOrEqual(maxTime),
        energy: LessThanOrEqual(maxEnergy),
      },
      order: { points: 'DESC' },
    });
  }

  async updateTask(id: number, updateData: Partial<Task>, owner: TaskManagerUser): Promise<Task> {
    const taskToBeUpdated: Task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } }});
    if (taskToBeUpdated) {
      if (updateData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: updateData.parentTaskId });

        if (parentTask) {
          updateData.parentTask = parentTask;
          delete updateData.parentTaskId;
        } else {
          throw new ForbiddenException('Cannot update task! Parent task does not exist!');
        }
      }

      Object.assign(taskToBeUpdated, updateData); // update the existing task object locally

      let allTasksOfOwner: Task[] = await this.getTasks(owner);
      const dependencyIsCircular: Boolean = await this.checkIfDependencyCircular(taskToBeUpdated, allTasksOfOwner);

      if (dependencyIsCircular) {
        throw new ForbiddenException('Cannot update task! Circular dependency detected!');
      } else {
        const updatedTask: Task = await this.tasksRepository.save(taskToBeUpdated);

        // make sure locally stored tasks are updated to reflect the change
        allTasksOfOwner = allTasksOfOwner.map((task: Task) => {
          if (task.id === updatedTask.id) {
            return updatedTask;
          } else {
            return task;
          }
        });

        return this.updatePointsAndSubtasksPoints(updatedTask, allTasksOfOwner);
      }
    } else {
      throw new ForbiddenException('Task not found!');
    }
  }

  async deleteTask(id: number, owner: TaskManagerUser): Promise<Object> {
    const task: Task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      return this.tasksRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new ForbiddenException('Task not found!');
    }
  }

  async touchTask(id: number, owner: TaskManagerUser): Promise<Task> {
    const task: Task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } }});
    if (task) {
      task.touchDate = new Date().toISOString().split('T')[0];

      const updatedTask: Task = await this.tasksRepository.save(task);
      const allTasksOfOwner: Task[] = await this.getTasks(owner);

      return this.updatePointsAndSubtasksPoints(updatedTask, allTasksOfOwner);
    } else {
      throw new ForbiddenException('Task not found!');
    }
  }

  async completeTask(id: number, owner: TaskManagerUser): Promise<Task> {
    const task: Task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } }, relations: ['subtasks'] });

    if (task) {
      const allSubtasksCompleted: Boolean = task.subtasks.every(subtask => subtask.completed);
      if (!allSubtasksCompleted) {
        throw new ForbiddenException('Cannot complete task! All subtasks must be completed first!');
      } else {
        task.completed = true;
        task.touchDate = new Date().toISOString().split('T')[0];
        const updatedTask: Task = await this.tasksRepository.save(task);
        // we do not need to update the points of subtasks as we know they must all be completed
        return updatedTask;
      }
    }
    throw new ForbiddenException('Task not found!');
  }

  async uncompleteTask(id: number, owner: TaskManagerUser): Promise<Task> {
    const task: Task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } }, relations: ['subtasks'] });

    if (task) {
      task.completed = false;
      task.touchDate = new Date().toISOString().split('T')[0];
      const updatedTask: Task = await this.tasksRepository.save(task);
      // we do not need to update the points of subtasks as we know they must all be completed
      return updatedTask;
    }
    throw new ForbiddenException('Task not found!');
  }
  
  private async updatePointsAndSubtasksPoints(currentTask: Task, allTasksOfOwner: Task[]): Promise<Task> {
    const parentTask: Task = allTasksOfOwner.find((task) => task.id === currentTask.parentTaskId);
    currentTask.points = await this.calculateTaskPoints(currentTask, parentTask);
    const savedTask: Task = await this.tasksRepository.save(currentTask);

    const subtasks: Task[] = allTasksOfOwner.filter((task) => task.parentTaskId === savedTask.id);
    
    for (const subtask of subtasks) {
      await this.updatePointsAndSubtasksPoints(subtask, allTasksOfOwner);
    }

    return savedTask; // return original task with points included
  }
  
  private async calculateTaskPoints(task: Task, parentTask: Task): Promise<number> {
    let points: number = 0;

    // base points calculation for the task
    points += task.energy;
    points += task.time;
    points += task.priority;

    // check to see if the task has not been touched within a week
    let touchDate: Date = new Date(task.touchDate);
    let weekAgoDate: Date = new Date();
    weekAgoDate.setDate(new Date().getDate() - 7);
    if (touchDate < weekAgoDate) {
      points += 2;
    }

    // add points proportional to how close the due date is
    if (task.dueDate) {
      const dueDate: number = new Date(task.dueDate).getTime();
      const nowDate: number = new Date().getTime();
      const difference: number = dueDate - nowDate;
      const daysDifference: number = Math.floor(difference / (1000 * 60 * 60 * 24));

      if (daysDifference < 5) {
        points += (5 - daysDifference) * 2;
      }
    }

    // inherit points from parent task
    if (parentTask) {
      const parentPoints: number = parentTask.points || 0;
      points += parentPoints * POINTINHERITANCE;
    }

    return Math.round(points);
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
}