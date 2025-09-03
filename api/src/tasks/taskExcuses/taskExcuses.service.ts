import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskExcuse } from './taskExcuse.entity';
import { TaskManagerUser } from '../../users/user.entity';
import { Task } from '../task.entity';

@Injectable()
export class TaskExcusesService {
  constructor(
    @InjectRepository(TaskExcuse)
    private excusesRepository: Repository<TaskExcuse>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
  ) {}

  async findExcuses(owner: TaskManagerUser): Promise<TaskExcuse[]> {
    return this.excusesRepository.find({ where: { owner: { id: owner.id } } });
  }

  async findExcuseById(owner: TaskManagerUser, id: number): Promise<TaskExcuse | undefined> {
    return this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
  }

  async createExcuse(owner: TaskManagerUser, excuseData: Partial<TaskExcuse>): Promise<TaskExcuse> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    
    if (user) {
      const task = await this.tasksRepository.findOneBy({ id: excuseData.taskId });
    
      if (task) {
        const existingActiveExcuse: TaskExcuse = await this.excusesRepository
          .createQueryBuilder("excuse")
          .leftJoinAndSelect("excuse.owner", "owner")
          .where("excuse.taskId = :id", { id: task.id })
          .andWhere("owner.id = :ownerId", { ownerId: owner.id })
          .andWhere("excuse.date + excuse.duration > NOW()")
          .getOne();

        if (!existingActiveExcuse) {
          const excuse: TaskExcuse = this.excusesRepository.create({
            content: excuseData.content,
            date: excuseData.date,
            duration: excuseData.duration,
            task: task,
            owner: user
          });

          const createdExcuse: TaskExcuse = await this.excusesRepository.save(excuse);
          delete createdExcuse.owner;
          delete createdExcuse.task;
          return createdExcuse;
        } else {
          throw new ForbiddenException('Cannot create excuse! Task already currently excused!');
        }
      } else {
        throw new NotFoundException('Cannot create excuse! Task does not exist!');
      }
    } else {
      throw new NotFoundException('Cannot create excuse! User does not exist!');
    }
  }

  async updateExcuse(owner: TaskManagerUser, id: number, newContent: string): Promise<TaskExcuse> {
    const excuseToBeUpdated: TaskExcuse = await this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuseToBeUpdated) {
      excuseToBeUpdated.content = newContent;

      return this.excusesRepository.save(excuseToBeUpdated);
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }

  async deleteExcuse(owner: TaskManagerUser, id: number): Promise<Object> {
    const excuse: TaskExcuse = await this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuse) {
      return this.excusesRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }

  async deleteExcuseByTaskId(owner: TaskManagerUser, id: number): Promise<Object> {
    const excuse = await this.excusesRepository
      .createQueryBuilder("excuse")
      .leftJoinAndSelect("excuse.owner", "owner")
      .where("excuse.taskId = :id", { id })
      .andWhere("owner.id = :ownerId", { ownerId: owner.id })
      .andWhere("excuse.date + excuse.duration > NOW()")
      .getOne();

    if (excuse) {
      return this.excusesRepository.delete({ id: excuse.id, owner: { id: owner.id } });
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }
}