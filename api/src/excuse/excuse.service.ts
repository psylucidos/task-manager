import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Excuse } from './excuse.entity';
import { TaskManagerUser } from 'src/users/user.entity';
import { Task } from 'src/tasks/task.entity';

@Injectable()
export class ExcuseService {
  constructor(
    @InjectRepository(Excuse)
    private excuseRepository: Repository<Excuse>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
  ) {}

  async findExcuses(owner: TaskManagerUser): Promise<Excuse[]> {
    return this.excuseRepository.find({ where: { owner: { id: owner.id } } });
  }

  async findExcuseById(owner: TaskManagerUser, id: number): Promise<Excuse | undefined> {
    return this.excuseRepository.findOne({ where: { id, owner: { id: owner.id } } });
  }

  async createExcuse(owner: TaskManagerUser, excuseData: Partial<Excuse>): Promise<Excuse> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    
    if (user) {
      const task = await this.tasksRepository.findOneBy({ id: excuseData.taskId });
    
      if (task) {
        const excuse: Excuse = this.excuseRepository.create({
          content: excuseData.content,
          date: excuseData.date,
          task: task,
          owner: user
        });
        const createdExcuse: Excuse = await this.excuseRepository.save(excuse);
        return createdExcuse;
      } else {
        throw new ForbiddenException('Cannot create excuse! Task does not exist!');
      }
    } else {
      throw new ForbiddenException('Cannot create excuse! User does not exist!');
    }
  }

  async updateExcuse(id: number, newContent: string, owner: TaskManagerUser): Promise<Excuse> {
    const excuseToBeUpdated: Excuse = await this.excuseRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuseToBeUpdated) {
      excuseToBeUpdated.content = newContent;

      return this.excuseRepository.save(excuseToBeUpdated);
    } else {
      throw new ForbiddenException('Excuse not found!');
    }
  }

  async deleteExcuse(owner: TaskManagerUser, id: number): Promise<Object> {
    const excuse: Excuse = await this.excuseRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuse) {
      return this.excuseRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new ForbiddenException('Excuse not found!');
    }
  }
}