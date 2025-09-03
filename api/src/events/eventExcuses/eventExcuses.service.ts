import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventExcuse } from './eventExcuse.entity';
import { TaskManagerUser } from '../../users/user.entity';
import { Event } from '../event.entity';

@Injectable()
export class EventExcusesService {
  constructor(
    @InjectRepository(EventExcuse)
    private excusesRepository: Repository<EventExcuse>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
  ) {}

  async findExcuses(owner: TaskManagerUser): Promise<EventExcuse[]> {
    return this.excusesRepository.find({ where: { owner: { id: owner.id } } });
  }

  async findExcuseById(owner: TaskManagerUser, id: number): Promise<EventExcuse | undefined> {
    return this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
  }

  async createExcuse(owner: TaskManagerUser, excuseData: Partial<EventExcuse>): Promise<EventExcuse> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    
    if (user) {
      const event: Event = await this.eventsRepository.findOneBy({ id: excuseData.eventId });
    
      if (event) {
        const existingActiveExcuse: EventExcuse = await this.excusesRepository
          .createQueryBuilder("excuse")
          .leftJoinAndSelect("excuse.owner", "owner")
          .where("excuse.eventId = :id", { id: event.id })
          .andWhere("owner.id = :ownerId", { ownerId: owner.id })
          .andWhere("excuse.date + excuse.duration > NOW()")
          .getOne();

        if (!existingActiveExcuse) {
          const excuse: EventExcuse = this.excusesRepository.create({
            content: excuseData.content,
            date: excuseData.date,
            duration: excuseData.duration,
            event: event,
            owner: user
          });
          
          const createdExcuse: EventExcuse = await this.excusesRepository.save(excuse);
          delete createdExcuse.owner;
          delete createdExcuse.event;
          return createdExcuse;
        } else {
          throw new ForbiddenException('Cannot create excuse! Event already currently excused!');
        }
      } else {
        throw new NotFoundException('Cannot create excuse! Task does not exist!');
      }
    } else {
      throw new NotFoundException('Cannot create excuse! User does not exist!');
    }
  }

  async updateExcuse(owner: TaskManagerUser, id: number, newContent: string): Promise<EventExcuse> {
    const excuseToBeUpdated: EventExcuse = await this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuseToBeUpdated) {
      excuseToBeUpdated.content = newContent;

      return this.excusesRepository.save(excuseToBeUpdated);
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }

  async deleteExcuse(owner: TaskManagerUser, id: number): Promise<Object> {
    const excuse: EventExcuse = await this.excusesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (excuse) {
      return this.excusesRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new NotFoundException('Excuse not found!');
    }
  }

  async deleteExcuseByEventId(owner: TaskManagerUser, id: number): Promise<Object> {
    const excuse = await this.excusesRepository
      .createQueryBuilder("excuse")
      .leftJoinAndSelect("excuse.owner", "owner")
      .where("excuse.eventId = :id", { id })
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