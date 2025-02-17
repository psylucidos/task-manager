import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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
    return this.updatePointsForTask(createdTask, owner);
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
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      const updatedTask = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
      return this.updatePointsForTask(updatedTask, owner);
    }
    throw new ForbiddenException();
  }

  async deleteTask(id: number, owner: User): Promise<void> {
    console.log(id, owner.id)
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      await this.tasksRepository.delete({ id, owner: { id: owner.id } });
      await this.updatePointsForDependentTasks(task, owner);
    } else {
      throw new ForbiddenException();
    }
  }

  async touchTask(id: number, owner: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      task.touchDate = new Date().toISOString().split('T')[0];
      const updatedTask = await this.tasksRepository.save(task);
      return this.updatePointsForTask(updatedTask, owner);
    }
    throw new ForbiddenException();
  }

  async completeTask(id: number, owner: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      task.completed = true;
      task.touchDate = new Date().toISOString().split('T')[0];
      const updatedTask = await this.tasksRepository.save(task);
      return this.updatePointsForTask(updatedTask, owner);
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

  private async updatePointsForTask(task: Task, owner: User): Promise<Task> {
    const tasks = await this.tasksRepository.find({ where: { owner: { id: owner.id } } });
    task.points = this.findTaskPoints(tasks, task);
    const updatedTask = this.tasksRepository.save(task);
    await this.updatePointsForDependentTasks(task, owner);
    return updatedTask;
  }

  private async updatePointsForDependentTasks(task: Task, owner: User): Promise<void> {
    const tasks = await this.tasksRepository.find({ where: { dependency: task.id } });
    for (const dependentTask of tasks) {
      await this.updatePointsForTask(dependentTask, owner);
    }
  }

  private findTaskPoints(tasks: Task[], task: Task): number {
    let points = 0;

    points += task.energy;
    points += Math.floor(task.time / 30);
    points += (6 - task.priority) * 2;

    let dependantTasks = 0;
    for (let n = 0; n < tasks.length; n += 1) {
      if (tasks[n].dependency === task.id) {
        dependantTasks += 1;
      }
    }
    points += dependantTasks * 2;

    let touchDate = new Date(task.touchDate);
    let weekAgoDate = new Date();
    weekAgoDate.setDate(new Date().getDate() - 7);
    if (touchDate < weekAgoDate) {
      points += 2;
    }

    if (!!task.dueDate) {
      const dueDate = new Date(task.dueDate).getTime();
      const nowDate = new Date().getTime();
      const difference = dueDate - nowDate;
      const daysDifference = Math.floor(difference / (1000 * 60 * 60 * 24));
      if (daysDifference < 5) {
        points += (5 - daysDifference) * 2;
      }
    }

    return points;
  }
}