import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskExcuse } from './taskExcuse.entity';
import { TaskManagerUser } from '../../users/user.entity';
import { Task } from '../task.entity';
import { getLocalizedDate } from '../../utils';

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
  
  async findExcusesCountByWeeks(owner: TaskManagerUser): Promise<Object[]> {
    const localizedTime = getLocalizedDate();

    // find the date of monday
    const localTimeMondayDate = new Date(localizedTime);
    localTimeMondayDate.setUTCHours(0, 0, 0, 0);
    const dayOfWeek = localTimeMondayDate.getUTCDay();
    let diffToMonday = (dayOfWeek + 6) % 7; // 0 = sunday, shift to monday start
    localTimeMondayDate.setUTCDate(localTimeMondayDate.getUTCDate() - diffToMonday);

    // find the monday of six weeks ago
    const sixWeeksAgo = new Date(localTimeMondayDate);
    sixWeeksAgo.setUTCHours(0, 0, 0, 0);
    sixWeeksAgo.setUTCDate(sixWeeksAgo.getUTCDate() - 7 * 5);

    const dbResults = await this.excusesRepository
      .createQueryBuilder('excuse')
      .leftJoin('excuse.owner', 'owner')
      .select("TO_CHAR(date_trunc('week', excuse.date), 'YYYY-MM-DD')", 'week_start')
      .addSelect('COUNT(*)', 'count')
      .where('excuse.date >= :sixWeeksAgo', {
        sixWeeksAgo: sixWeeksAgo.toISOString().split('T')[0],
      })
      .andWhere('owner.id = :ownerId', {
        ownerId: owner.id
      })
      .groupBy("date_trunc('week', excuse.date)")
      .orderBy("date_trunc('week', excuse.date)", 'ASC')
      .getRawMany();

    const result = [];
    const weekMap = Object.fromEntries(
      dbResults.map((r) => [r.week_start, parseInt(r.count)])
    );

    for (let d = new Date(sixWeeksAgo); d <= localTimeMondayDate; d.setDate(d.getDate() + 7)) {
      d.setUTCHours(0, 0, 0, 0); // account for daylight savings changes
      
      const weekStartStr = d.toISOString().split('T')[0];
      result.push({
        week_start: weekStartStr,
        count: weekMap[weekStartStr] || 0,
      });
    }

    return result;
  }

  async findExcusesCountByDays(owner: TaskManagerUser): Promise<Object[]> {
    const localizedTime = getLocalizedDate();

    const oneWeekAgo = new Date(localizedTime);
    oneWeekAgo.setDate(oneWeekAgo.getUTCDate() - 6);
    oneWeekAgo.setUTCHours(0, 0, 0, 0);
  
    const dbResults = await this.excusesRepository
      .createQueryBuilder('excuse')
      .leftJoin('excuse.owner', 'owner')
      .select("TO_CHAR(excuse.date, 'YYYY-MM-DD')", 'date')
      .addSelect('COUNT(*)', 'count')
      .where('excuse.date >= :oneWeekAgo', {
        oneWeekAgo: oneWeekAgo.toISOString().split('T')[0],
      })
      .andWhere('owner.id = :ownerId', {
        ownerId: owner.id
      })
      .groupBy("TO_CHAR(excuse.date, 'YYYY-MM-DD')")
      .orderBy("TO_CHAR(excuse.date, 'YYYY-MM-DD')", 'ASC')
      .getRawMany();
    
    const result = [];
    const dateMap = Object.fromEntries(
      dbResults.map((r) => [r.date, parseInt(r.count)])
    );
  
    for (let d = new Date(oneWeekAgo); d <= localizedTime; d.setDate(d.getDate() + 1)) {
      d.setUTCHours(0, 0, 0, 0); // account for daylight savings changes

      const dateStr = d.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        count: dateMap[dateStr] || 0,
      });
    }
  
    return result;
  }

  async createExcuse(owner: TaskManagerUser, excuseData: Partial<TaskExcuse>): Promise<TaskExcuse> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    
    if (user) {
      const task = await this.tasksRepository.findOneBy({ id: excuseData.taskId });
    
      if (task) {
        const excuse: TaskExcuse = this.excusesRepository.create({
          content: excuseData.content,
          date: excuseData.date,
          task: task,
          owner: user
        });
        const createdExcuse: TaskExcuse = await this.excusesRepository.save(excuse);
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
}