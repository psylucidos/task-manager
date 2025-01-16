import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
  ) {}

  async createTask(taskData: Partial<Task>): Promise<Task> {
    const task = this.tasksRepository.create(taskData);
    return this.tasksRepository.save(task);
  }

  async readTasks(categoryFilter?: string): Promise<Task[]> {
    return this.tasksRepository.find({
      where: categoryFilter ? { category: categoryFilter, completed: false } : { completed: false },
      order: { priority: 'ASC' },
    });
  }

  async updateTask(id: number, updateData: Partial<Task>): Promise<Task> {
    await this.tasksRepository.update(id, updateData);
    return this.tasksRepository.findOne({ where: { id } });
  }

  async deleteTask(id: number): Promise<void> {
    await this.tasksRepository.delete(id);
  }

  async touchTask(id: number): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id } });
    if (task) {
      task.touchDate = new Date().toISOString().split('T')[0];
      return this.tasksRepository.save(task);
    }
    throw new Error('Task Not Found!');
  }

  async completeTask(id: number): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id } });
    if (task) {
      task.completed = true;
      task.touchDate = new Date().toISOString().split('T')[0];
      return this.tasksRepository.save(task);
    }
    throw new Error('Task Not Found!');
  }

  async getCompletedTasks(): Promise<Task[]> {
    return this.tasksRepository.find({ where: { completed: true } });
  }

  async getTaskPoints(id: number): Promise<number> {
    const task = await this.tasksRepository.findOne({ where: { id } });
    if (task) {
      // Implement your logic to calculate task points
      return 0; // Placeholder
    }
    throw new Error('Task Not Found!');
  }
}