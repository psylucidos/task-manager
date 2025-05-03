import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Equal, LessThanOrEqual, Not, Repository, TreeRepository } from 'typeorm';

import { Task } from '../tasks/task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';

import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(isBetween);

type Interval = 'daily' | 'weekly' | 'monthly' | 'yearly';

interface TaskWithPointsAndTypeName extends Task {
  points: number;
  type: string;
}

interface RecurringTaskWithPointsAndTypeName extends RecurringTask {
  points: number;
  type: string;
}

interface EventWithTypeName extends Event {
  type: string;
}
type CombinedTaskTypeArray = (TaskWithPointsAndTypeName | RecurringTaskWithPointsAndTypeName | EventWithTypeName)[];

@Injectable()
export class TodoService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(Task)
    private tasksTreeRepository: TreeRepository<Task>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(RecurringTask)
    private recurringTasksRepository: Repository<RecurringTask>
  ) {}

  private parabolaPointFunction(x: number): number {
    return (x**2) / 5
  }

  private duedatePointFunction(daysDifference: number): number {
    return (6 / (daysDifference + 3)) * Number(process.env.POINTS_DUEDATE_MULTIPLIER);
  }
  
  private getBasePointsForTask(task: Task, userTimezone: string): number {
    let points: number = 0;

    // base points calculation for the task
    points += this.parabolaPointFunction(task.energy) * Number(process.env.POINTS_ENERGY_MULTIPLIER);
    points += this.parabolaPointFunction(task.time) * Number(process.env.POINTS_TIME_MULTIPLIER);
    points += this.parabolaPointFunction(task.priority) * Number(process.env.POINTS_PRIORITY_MULTIPLIER);

    // add points proportional to how close the due date is
    if (task.dueDate) {
      const dueDate = dayjs.utc(task.dueDate);
      const userCurrentDate = dayjs().tz(userTimezone).startOf('day').utc();
      const daysDifference: number = dueDate.diff(userCurrentDate, 'days');

      if (daysDifference >= 0) { // ensure due date is in future
        points += this.duedatePointFunction(daysDifference);
      } else {
        points += Number(process.env.POINTS_DUEDATE_OVERDUE); // if task due date is overdue
      }
    }

    return points;
  }

  private getRecurringTaskDueDate(task: RecurringTask): Dayjs {
    const now = dayjs.utc().startOf('day');
    let dueDate = dayjs.utc(task.startDate);
  
    const unitMap: Record<Interval, dayjs.ManipulateType> = {
      daily: 'day',
      weekly: 'week',
      monthly: 'month',
      yearly: 'year',
    };
  
    const intervalUnit = unitMap[task.interval];
  
    while (dueDate.isBefore(now)) {
      dueDate = dueDate.add(1, intervalUnit);
    }
  
    return dueDate;
  }

  private getBasePointsForRecurringTask(task: RecurringTask, userTimezone: string): number {
    let points: number = 0;

    // base points calculation for the task
    points += this.parabolaPointFunction(task.energy) * Number(process.env.POINTS_ENERGY_MULTIPLIER);
    points += this.parabolaPointFunction(task.time) * Number(process.env.POINTS_TIME_MULTIPLIER);
    points += this.parabolaPointFunction(task.priority) * Number(process.env.POINTS_PRIORITY_MULTIPLIER);

    // add points proportional to how close the due date is
    const duedate = this.getRecurringTaskDueDate(task);
    const userCurrentDate = dayjs().tz(userTimezone).startOf('day').utc();
    const daysDifference: number = duedate.diff(userCurrentDate, 'days');

    if (daysDifference >= 0) { // ensure due date is in future
      points += this.duedatePointFunction(daysDifference);
    } else {
      points += Number(process.env.POINTS_DUEDATE_OVERDUE); // if task due date is overdue
    }

    return Math.round(points);
  }

  private async getPointsForTask(task: Task, userTimezone: string): Promise<number> {
    const ancestors = (await this.tasksTreeRepository.findAncestors(task)).reverse();

    let lastTaskPoints = 0;
    for (let i = 0; i < ancestors.length; i += 1) {
      let currentTask: Task = ancestors[i];
      const basePoints: number = this.getBasePointsForTask(currentTask, userTimezone);
      lastTaskPoints = basePoints + (lastTaskPoints * Number(process.env.POINTS_INHERITENCE));

      if (currentTask.id === task.id) {
        return Math.round(lastTaskPoints);
      }
    }
  }

  private async getPointsForRecurringTask(task: RecurringTask, userTimezone: string): Promise<number> {
    const parentPoints = task.parentTask ? await this.getPointsForTask(task.parentTask, userTimezone) : 0;
    const basePoints = await this.getBasePointsForRecurringTask(task, userTimezone);
    return parentPoints + basePoints;
  }

  private isRecurringTaskCompleted(task: RecurringTask, userTimezone: string): boolean {
    const nowLocal: Dayjs = dayjs().utc().tz(userTimezone);
    const startDate: Dayjs = dayjs.utc(task.startDate).tz(userTimezone);

    if (!task.completions || task.completions.length === 0) {
      return false;
    }

    // check for any early completion before or on startDate (counts for first interval)
    const hasEarlyCompletion = task.completions.some(c => {
      const completedDate = dayjs(c.completedDate);
      return completedDate.isSameOrBefore(startDate);
    });

    if (hasEarlyCompletion && nowLocal.isBefore(startDate)) {
      return true; // user completed before it even began
    }

    if (nowLocal.isBefore(startDate)) {
      return false; // task hasn't started yet and wasn't completed early
    }

    let intervalStart: Dayjs;
    let intervalEnd: Dayjs;

    switch (task.interval) {
      case 'daily': {
        const daysPassed = nowLocal.diff(startDate, 'day');
        intervalStart = startDate.add(daysPassed, 'day').startOf('day');
        intervalEnd = intervalStart.endOf('day');
        break;
      }
      case 'weekly': {
        const weeksPassed = nowLocal.diff(startDate, 'week');
        intervalStart = startDate.add(weeksPassed, 'week').startOf('day');
        intervalEnd = intervalStart.add(1, 'week').subtract(1, 'second');
        break;
      }
      case 'monthly': {
        const monthsPassed = nowLocal.diff(startDate, 'month');
        intervalStart = startDate.add(monthsPassed, 'month').startOf('day');
        intervalEnd = intervalStart.add(1, 'month').subtract(1, 'second');
        break;
      }
      case 'yearly': {
        const yearsPassed = nowLocal.diff(startDate, 'year');
        intervalStart = startDate.add(yearsPassed, 'year').startOf('day');
        intervalEnd = intervalStart.add(1, 'year').subtract(1, 'second');
        break;
      }
      default:
        throw new Error(`Unsupported interval: ${task.interval}`);
    }

    // check for any completion within the current interval
    if (task.completions) {
      return task.completions.some(c => {
        const completedDate = dayjs(c.completedDate);
        return completedDate.isBetween(intervalStart, intervalEnd, null, '[]'); // inclusive
      });
    }

    return false;
  }

  async getItemsWithPointsFiltered(owner: TaskManagerUser, maxTime: number, maxEnergy: number): Promise<CombinedTaskTypeArray> {
    // tasks
    const currentDate = dayjs().tz(owner.timezone).startOf('day').utc().toISOString();
    const query = this.tasksRepository
      .createQueryBuilder('task')
      .where('task.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('task.completed = false')
      .andWhere('(task.touchDate IS NULL OR task.touchDate != :currentDate)', {
        currentDate: currentDate,
      })
      .andWhere('task.time <= :maxTime', { maxTime })
      .andWhere('task.energy <= :maxEnergy', { maxEnergy })
      .andWhere(qb => {
        const subtaskSubquery = qb.subQuery()
          .select('1')
          .from('task', 'subtask')
          .where('subtask.parentTaskId = task.id')
          .andWhere('subtask.completed = false')
          .getQuery();
        return `NOT EXISTS ${subtaskSubquery}`;
      })
      .andWhere(qb => {
        const eventSubquery = qb.subQuery()
          .select('1')
          .from('event', 'event')
          .where('event.parentTaskId = task.id')
          .andWhere('event.completed = false')
          .getQuery();
        return `NOT EXISTS ${eventSubquery}`;
      })
      .andWhere(qb => {
        const recurringSubquery = qb.subQuery()
          .select('1')
          .from('recurring_task', 'recurringTask')
          .where('recurringTask.parentTaskId = task.id')
          .andWhere('recurringTask.permanentlyCompleted = false')
          .getQuery();
        return `NOT EXISTS ${recurringSubquery}`;
      });
    const uncompleteTasks: Task[] = await query.getMany();
    const uncompleteTasksWithPoints: TaskWithPointsAndTypeName[] = await Promise.all(uncompleteTasks.map(async (task: Task) => {
      return {
        ...task,
        points: await this.getPointsForTask(task, owner.timezone),
        type: 'task'
      }
    }));

    // recurring tasks
    const activeRecurringTasks = await this.recurringTasksRepository
      .createQueryBuilder('recurringTask')
      .leftJoinAndSelect('recurringTask.completions', 'completion')
      .leftJoinAndSelect('recurringTask.parentTask', 'parentTask')
      .where('recurringTask.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('recurringTask.permanentlyCompleted = false')
      .andWhere('recurringTask.energy <= :maxEnergy', { maxEnergy })
      .andWhere('recurringTask.time <= :maxTime', { maxTime })
      .andWhere('(recurringTask.touchDate IS NULL OR recurringTask.touchDate != :currentDate)', {
        currentDate: currentDate,
      })
      .getMany();    
    const uncompleteRecurringTasks = activeRecurringTasks.filter((task: RecurringTask) => {
      return !this.isRecurringTaskCompleted(task, owner.timezone);
    });
    const activeRecurringTasksWithPoints: RecurringTaskWithPointsAndTypeName[] = await Promise.all(uncompleteRecurringTasks.map(async (task: RecurringTask) => {
      return {
        ...task,
        points: await this.getPointsForRecurringTask(task, owner.timezone),
        type: 'recurring'
      }
    }));

    // events
    const nowUtc = dayjs().utc().toISOString();
    const uncompleteEventsForCurrentTime = await this.eventsRepository
      .createQueryBuilder('event')
      .where('event.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('event.completed = false')
      .andWhere(':nowUtc BETWEEN event.startTime AND event.endTime', { nowUtc })
      .getMany();
    const uncompleteEventsForCurrentTimeWithType: EventWithTypeName[] = uncompleteEventsForCurrentTime.map((event: Event) => {
      return {
        ...event,
        type: 'event',
      };
    });
    const uncompleteEventsForCurrentTimeByPriority: EventWithTypeName[] = uncompleteEventsForCurrentTimeWithType.sort((a: EventWithTypeName, b: EventWithTypeName) => b.priority - a.priority);

    let combinedArray: any = [...uncompleteTasksWithPoints, ...activeRecurringTasksWithPoints];
    combinedArray = combinedArray.sort((a: any, b: any) => b.points - a.points);
    let sortedArrayWithEventsFirst = [...uncompleteEventsForCurrentTimeByPriority, ...combinedArray];
    return sortedArrayWithEventsFirst;
  }
}
