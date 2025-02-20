import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { User } from '../users/user.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
  ) {}

  async createTask(taskData: Partial<Task>, owner: User): Promise<Task> {
    const task = this.tasksRepository.create({ ...taskData, owner: { id: owner.id } });
    const createdTask = await this.tasksRepository.save(task);
    const populatedTask = await this.tasksRepository.findOne({ where: { id: createdTask.id }, relations: ['parentTask'] });
    return this.recalculateSubtaskPoints(populatedTask, owner);
  }

  async readTasks(owner: User, categoryFilter?: string): Promise<Task[]> {
    return this.tasksRepository.find({
      where: { owner: { id: owner.id }, ...(categoryFilter ? { category: categoryFilter, completed: false } : { completed: false }) },
      order: { priority: 'ASC' },
    });
  }

  async findTaskWithMostPoints(owner: User): Promise<Task> {
    return this.tasksRepository.findOne({
      where: { owner: { id: owner.id }, completed: false },
      order: { points: 'DESC' },
    });
  }

  async updateTask(id: number, updateData: Partial<Task>, owner: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } }, relations: ['subtasks', 'parentTask'] });
    if (task) {
      Object.assign(task, updateData);
      const updatedTask = await this.tasksRepository.save(task);
      const populatedTask = await this.tasksRepository.findOne({ where: { id }, relations: ['parentTask'] });
      return this.recalculateSubtaskPoints(populatedTask, owner);
    }
    throw new ForbiddenException();
  }

  async deleteTask(id: number, owner: User): Promise<void> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      await this.tasksRepository.delete({ id, owner: { id: owner.id } });
      const populatedTask = await this.tasksRepository.findOne({ where: { id }, relations: ['parentTask'] });
      await this.recalculateSubtaskPoints(populatedTask, owner);
    } else {
      throw new ForbiddenException();
    }
  }

  async touchTask(id: number, owner: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } }, relations: ['parentTask'] });
    if (task) {
      task.touchDate = new Date().toISOString().split('T')[0];
      const updatedTask = await this.tasksRepository.save(task);
      const populatedTask = await this.tasksRepository.findOne({ where: { id }, relations: ['parentTask'] });
      return this.recalculateSubtaskPoints(populatedTask, owner);
    }
    throw new ForbiddenException();
  }

  async completeTask(id: number, owner: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } }, relations: ['parentTask'] });

    if (task) {
      const allSubtasksCompleted = task.subtasks.every(subtask => subtask.completed);
      if (!allSubtasksCompleted) {
        throw new ForbiddenException('Cannot complete task. All subtasks must be completed first.');
      }

      task.completed = true;
      task.touchDate = new Date().toISOString().split('T')[0];
      const updatedTask = await this.tasksRepository.save(task);
      const populatedTask = await this.tasksRepository.findOne({ where: { id }, relations: ['parentTask'] });
      return this.recalculateSubtaskPoints(populatedTask, owner);
    }
    throw new ForbiddenException();
  }

  async getCompletedTasks(owner: User): Promise<Task[]> {
    return this.tasksRepository.find({ where: { owner: { id: owner.id }, completed: true } });
  }

  async getTaskPoints(id: number, owner: User): Promise<number> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      return task.points;
    }
    throw new ForbiddenException();
  }
  
  /*
   * task argument MUST be passed with parentTask populated!
   */
  private async recalculateSubtaskPoints(task: Task, owner: User): Promise<Task> {
    task.points = await this.calculateTaskPoints(task);
    const savedTask = await this.tasksRepository.save(task);

    let subtasks = [];
    if (task.subtasks === undefined) {
      console.log('qeury!')
      subtasks = await this.tasksRepository.find({
        where: { parentTask: { id: task.id } },
        relations: ['subtasks']
      });
      subtasks = subtasks.map((subtask) => ({ ...subtask, parentTask: task }));
    } else {
      subtasks = task.subtasks;
      subtasks = subtasks.map((subtask) => ({ ...subtask, parentTask: task }));
    }
    
    for (const subtask of subtasks) {
      await this.recalculateSubtaskPoints(subtask, owner);
    }

    return savedTask;
  }
  
  private async calculateTaskPoints(task: Task): Promise<number> {
    let points = 0;

    // Base points calculation for the task
    points += task.energy;
    points += Math.floor(task.time / 30);
    points += (6 - task.priority) * 2;

    // Logic for last touch date
    let touchDate = new Date(task.touchDate);
    let weekAgoDate = new Date();
    weekAgoDate.setDate(new Date().getDate() - 7);
    if (touchDate < weekAgoDate) {
      points += 2;
    }

    // Due date logic
    if (task.dueDate) {
      const dueDate = new Date(task.dueDate).getTime();
      const nowDate = new Date().getTime();
      const difference = dueDate - nowDate;
      const daysDifference = Math.floor(difference / (1000 * 60 * 60 * 24));
      if (daysDifference < 5) {
        points += (5 - daysDifference) * 2;
      }
    }

    // Inherit points from parent task
    if (task.parentTask) {
      const parentPoints = task.parentTask.points || 0;
      const subtaskInheritancePercentage = 0.4; // 40% inheritance
      points += parentPoints * subtaskInheritancePercentage;
    }

    return Math.round(points);
  }
}