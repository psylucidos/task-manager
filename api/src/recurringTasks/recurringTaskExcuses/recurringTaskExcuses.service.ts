import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecurringTaskExcuse } from './recurringTaskExcuse.entity';
import { TaskManagerUser } from '../../users/user.entity';
import { RecurringTask } from '../../recurringTasks/recurringTask.entity';

@Injectable()
export class RecurringTaskExcusesService {
  constructor(
    @InjectRepository(RecurringTaskExcuse)
    private excusesRepository: Repository<RecurringTaskExcuse>,
    @InjectRepository(RecurringTask)
    private recurringTasksRepository: Repository<RecurringTask>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
  ) {}

  async findExcuses(owner: TaskManagerUser): Promise<RecurringTaskExcuse[]> {
    return this.excusesRepository.find({ where: { owner: { id: owner.id } } });
  }

  async findExcuseById(owner: TaskManagerUser, id: number): Promise<RecurringTaskExcuse | undefined> {
    return this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
  }

  async createExcuse(owner: TaskManagerUser, excuseData: Partial<RecurringTaskExcuse>): Promise<RecurringTaskExcuse> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    
    if (user) {
      const recurringTask = await this.recurringTasksRepository.findOneBy({ id: excuseData.recurringTaskId });
    
      if (recurringTask) {
        const existingActiveExcuse: RecurringTaskExcuse = await this.excusesRepository
          .createQueryBuilder("excuse")
          .leftJoinAndSelect("excuse.owner", "owner")
          .where("excuse.recurringTaskId = :id", { id: recurringTask.id })
          .andWhere("owner.id = :ownerId", { ownerId: owner.id })
          .andWhere("excuse.date + excuse.duration > NOW()")
          .getOne();

        if (!existingActiveExcuse) {
          const excuse: RecurringTaskExcuse = this.excusesRepository.create({
            content: excuseData.content,
            date: excuseData.date,
            duration: excuseData.duration,
            recurringTask: recurringTask,
            owner: user
          });
          
          const createdExcuse: RecurringTaskExcuse = await this.excusesRepository.save(excuse);
          delete createdExcuse.owner;
          delete createdExcuse.recurringTask;
          return createdExcuse;
        } else {
          throw new ForbiddenException('Cannot create excuse! Recurring task already currently excused!');
        }
      } else {
        throw new NotFoundException('Cannot create excuse! Recurring task does not exist!');
      }
    } else {
      throw new NotFoundException('Cannot create excuse! User does not exist!');
    }
  }

  async updateExcuse(owner: TaskManagerUser, id: number, newContent: string): Promise<RecurringTaskExcuse> {
    const excuseToBeUpdated: RecurringTaskExcuse = await this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuseToBeUpdated) {
      excuseToBeUpdated.content = newContent;

      return this.excusesRepository.save(excuseToBeUpdated);
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }

  async deleteExcuse(owner: TaskManagerUser, id: number): Promise<Object> {
    const excuse: RecurringTaskExcuse = await this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuse) {
      return this.excusesRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }

  async deleteExcuseByRecurringTaskId(owner: TaskManagerUser, id: number): Promise<Object> {
    const excuse = await this.excusesRepository
      .createQueryBuilder("excuse")
      .leftJoinAndSelect("excuse.owner", "owner")
      .where("excuse.recurringTaskId = :id", { id })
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