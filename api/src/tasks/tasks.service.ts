import { Injectable } from '@nestjs/common';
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
    console.log('create service');
    console.log(taskData)
    const task = this.tasksRepository.create({ ...taskData, owner: { id: owner.id } });
    return this.tasksRepository.save(task);
  }

  async readTasks(owner: User, categoryFilter?: string): Promise<Task[]> {
    return this.tasksRepository.find({
      where: { owner: { id: owner.id }, ...(categoryFilter ? { category: categoryFilter, completed: false } : { completed: false }) },
      order: { priority: 'ASC' },
    });
  }

  async updateTask(id: number, updateData: Partial<Task>, owner: User): Promise<Task> {
    await this.tasksRepository.update(id, updateData);
    return this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
  }

  async deleteTask(id: number, owner: User): Promise<void> {
    await this.tasksRepository.delete({ id, owner: { id: owner.id } });
  }

  async touchTask(id: number, owner: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      task.touchDate = new Date().toISOString().split('T')[0];
      return this.tasksRepository.save(task);
    }
    throw new Error('Task Not Found!');
  }

  async completeTask(id: number, owner: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      task.completed = true;
      task.touchDate = new Date().toISOString().split('T')[0];
      return this.tasksRepository.save(task);
    }
    throw new Error('Task Not Found!');
  }

  async getCompletedTasks(owner: User): Promise<Task[]> {
    return this.tasksRepository.find({ where: { owner: { id: owner.id }, completed: true } });
  }

  async getTaskPoints(id: number, owner: User): Promise<number> {
    const task = await this.tasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      // Implement your logic to calculate task points
      return 0; // Placeholder
    }
    throw new Error('Task Not Found!');
  }
}