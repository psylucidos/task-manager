import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, TreeRepository } from 'typeorm';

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

interface TaskWithPoints extends Task { points: number; };
interface RecurringTaskWithPoints extends RecurringTask { points: number; };

interface TodoResponse {
  type: string;
  item: Task | Event | RecurringTask | null;
};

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
    const nowLocal: Dayjs = dayjs.utc().tz(userTimezone);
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
        const weeksPassed = nowLocal.diff(startDate.add(1, 'day'), 'week');
        const dateOfEndOfLastInterval = startDate.add(weeksPassed, 'week');

        if (dateOfEndOfLastInterval.isSame(startDate)) {
          intervalStart = dateOfEndOfLastInterval;
          intervalEnd = intervalStart.add(1, 'week').endOf('day');
        } else {
          intervalStart = dateOfEndOfLastInterval.add(1, 'day');
          intervalEnd = intervalStart.add(1, 'week').subtract(1, 'day').endOf('day');
        }
        break;
      }
      case 'monthly': {
        const monthsPassed = nowLocal.diff(startDate.add(1, 'day'), 'month');
        const dateOfEndOfLastInterval = startDate.add(monthsPassed, 'month');

        if (dateOfEndOfLastInterval.isSame(startDate)) {
          intervalStart = dateOfEndOfLastInterval;
          intervalEnd = intervalStart.add(1, 'month').endOf('day');
        } else {
          intervalStart = dateOfEndOfLastInterval.add(1, 'day');
          intervalEnd = intervalStart.add(1, 'month').subtract(1, 'day').endOf('day');
        }
        break;
      }
      case 'yearly': {
        const yearsPassed = nowLocal.diff(startDate.add(1, 'day'), 'year');
        const dateOfEndOfLastInterval = startDate.add(yearsPassed, 'year');

        if (dateOfEndOfLastInterval.isSame(startDate)) {
          intervalStart = dateOfEndOfLastInterval;
          intervalEnd = intervalStart.add(1, 'year').endOf('day');
        } else {
          intervalStart = dateOfEndOfLastInterval.add(1, 'day');
          intervalEnd = intervalStart.add(1, 'year').subtract(1, 'day').endOf('day');
        }
        break;
      }
      default: {
        throw new Error(`Unsupported interval: ${task.interval}`);
      }
    }

    // check for any completion within the current interval
    if (task.completions) {
      return task.completions.some(c => {
        const completedDate = dayjs.utc(c.completedDate).tz(userTimezone);
        return completedDate.isBetween(intervalStart, intervalEnd, null, '[]'); // inclusive
      });
    }

    return false;
  }

  private getTopItem(sortedTasks: TaskWithPoints[], sortedRecuringTasks: RecurringTaskWithPoints[]) {
    const hasTask = sortedTasks.length > 0;
    const hasRecurring = sortedRecuringTasks.length > 0;
  
    if (!hasTask && !hasRecurring) {
      return { type: 'none', item: null };
    }
  
    if (hasTask && !hasRecurring) {
      return { type: 'task', item: sortedTasks[0] };
    }
  
    if (!hasTask && hasRecurring) {
      return { type: 'recurring', item: sortedRecuringTasks[0] };
    }
  
    // both exist, compare points
    return sortedTasks[0].points > sortedRecuringTasks[0].points
      ? { type: 'task', item: sortedTasks[0] }
      : { type: 'recurring', item: sortedRecuringTasks[0] };
  }

  async findItemToDo(
    owner: TaskManagerUser,
    maxTime: number,
    maxEnergy: number,
    excludedEventIds: number[],
    excludedTaskIds: number[],
    excludedRecurringTaskIds: number[],
    excludedProjectIds: number[],
  ): Promise<TodoResponse> {
    // events
    const nowUtc = dayjs().utc().toISOString();

    let eventsQuery = this.eventsRepository
      .createQueryBuilder('event')
      .where('event.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('event.completed = false')
      .andWhere(':nowUtc BETWEEN event.startTime AND event.endTime', { nowUtc });
    
    if (excludedEventIds.length > 0) {
      eventsQuery.andWhere(`event.id NOT IN (${excludedEventIds.join(', ')})`);
    }

    if (excludedProjectIds.length > 0) {
      eventsQuery.andWhere(`event.projectId NOT IN (${excludedProjectIds.join(', ')})`);
    }
    
    const uncompleteEventsForCurrentTime = await eventsQuery.getMany();
    const uncompleteEventsForCurrentTimeByPriority: Event[] = uncompleteEventsForCurrentTime.sort((a: Event, b: Event) => b.priority - a.priority);

    if (uncompleteEventsForCurrentTimeByPriority.length > 0) {
      return {
        type: 'event',
        item: uncompleteEventsForCurrentTimeByPriority[0],
      };
    }
        
    // tasks
    const currentDate = dayjs().tz(owner.timezone).startOf('day').utc().toISOString();
    let tasksQuery = this.tasksRepository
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

    if (excludedTaskIds.length > 0) {
      tasksQuery.andWhere(`task.id NOT IN (${excludedTaskIds.join(', ')})`);
    }

    if (excludedProjectIds.length > 0) {
      tasksQuery.andWhere(`task.projectId NOT IN (${excludedProjectIds.join(', ')})`);
    }

    const uncompleteTasks: Task[] = await tasksQuery.getMany();
    const uncompleteTasksWithPoints: TaskWithPoints[] = await Promise.all(uncompleteTasks.map(async (task: Task) => {
      return {
        ...task,
        points: await this.getPointsForTask(task, owner.timezone)
      }
    }));
    const sortedTasks = uncompleteTasksWithPoints.sort((a: TaskWithPoints, b: TaskWithPoints) => b.points - a.points);

    // recurring tasks
    let recurringTasksQuery = await this.recurringTasksRepository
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

    if (excludedRecurringTaskIds.length > 0) {
      recurringTasksQuery.andWhere(`recurringTask.id NOT IN (${excludedRecurringTaskIds.join(', ')})`);
    }

    if (excludedProjectIds.length > 0) {
      recurringTasksQuery.andWhere(`recurringTask.projectId NOT IN (${excludedProjectIds.join(', ')})`);
    }

    const activeRecurringTasks = await recurringTasksQuery.getMany();
    const uncompleteRecurringTasks = activeRecurringTasks.filter((task: RecurringTask) => {
      return !this.isRecurringTaskCompleted(task, owner.timezone);
    });
    const activeRecurringTasksWithPoints: RecurringTaskWithPoints[] = await Promise.all(uncompleteRecurringTasks.map(async (task: RecurringTask) => {
      return {
        ...task,
        points: await this.getPointsForRecurringTask(task, owner.timezone)
      }
    }));
    const sortedRecuringTasks = activeRecurringTasksWithPoints.sort((a: RecurringTaskWithPoints, b: RecurringTaskWithPoints) => b.points - a.points);

    return this.getTopItem(sortedTasks, sortedRecuringTasks);
  }
}
