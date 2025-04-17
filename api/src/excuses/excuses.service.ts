import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Excuse } from './excuse.entity';
import { TaskManagerUser } from 'src/users/user.entity';
import { Task } from 'src/tasks/task.entity';

@Injectable()
export class ExcusesService {
  constructor(
    @InjectRepository(Excuse)
    private excusesRepository: Repository<Excuse>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
  ) {}

  async findExcuses(owner: TaskManagerUser): Promise<Excuse[]> {
    return this.excusesRepository.find({ where: { owner: { id: owner.id } } });
  }

  async findExcuseById(owner: TaskManagerUser, id: number): Promise<Excuse | undefined> {
    return this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
  }

  async createExcuse(owner: TaskManagerUser, excuseData: Partial<Excuse>): Promise<Excuse> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    
    if (user) {
      const task = await this.tasksRepository.findOneBy({ id: excuseData.taskId });
    
      if (task) {
        const excuse: Excuse = this.excusesRepository.create({
          content: excuseData.content,
          date: excuseData.date,
          task: task,
          owner: user
        });
        const createdExcuse: Excuse = await this.excusesRepository.save(excuse);
        delete createdExcuse.owner;
        delete createdExcuse.task;
        return createdExcuse;
      } else {
        throw new NotFoundException('Cannot create excuse! Task does not exist!');
      }
    } else {
      throw new NotFoundException('Cannot create excuse! User does not exist!');
    }
  }

  async updateExcuse(owner: TaskManagerUser, id: number, newContent: string): Promise<Excuse> {
    const excuseToBeUpdated: Excuse = await this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuseToBeUpdated) {
      excuseToBeUpdated.content = newContent;

      return this.excusesRepository.save(excuseToBeUpdated);
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }

  async deleteExcuse(owner: TaskManagerUser, id: number): Promise<Object> {
    const excuse: Excuse = await this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuse) {
      return this.excusesRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }
}