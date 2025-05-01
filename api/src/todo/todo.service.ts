import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Task } from '../tasks/task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';

import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

dayjs.extend(utc);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

type CombinedTaskTypeArray = (Task | Event | RecurringTask)[];

@Injectable()
export class TodoService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(RecurringTask)
    private recurringTasksRepository: Repository<RecurringTask>
  ) {}

  private isRecurringTaskCompleted(task: RecurringTask): boolean {
    const now: Dayjs = dayjs().utc();
    const startDate: Dayjs = dayjs.utc(task.startDate);
  
    if (now.isBefore(startDate)) {
      return false; // task hasn't started yet
    }
  
    let intervalStart: dayjs.Dayjs;
  
    switch (task.interval) {
      case 'daily':
        intervalStart = now.startOf('day');
        break;
      case 'weekly':
        intervalStart = now.startOf('week'); // sunday is start
        break;
      case 'monthly':
        intervalStart = now.startOf('month');
        break;
      case 'yearly':
        intervalStart = now.startOf('year');
        break;
      default:
        throw new Error(`Unsupported interval: ${task.interval}`);
    }
  
    // filter completions that fall within current interval
    if (task.completions) {
      return task.completions.some(c => {
        const completedDate = dayjs(c.completedDate);
        return completedDate.isSameOrAfter(intervalStart) && completedDate.isSameOrBefore(now);
      });
    } else {
      return false; // if completions isn't populated return false
    }
  }

  async getItemsWithPoints(owner: TaskManagerUser): Promise<CombinedTaskTypeArray> {
    // const uncompleteTasks = await this.tasksRepository.find({
    //   where: { owner: { id: owner.id }, completed: false },
    // });
    const currentDate = dayjs.utc().startOf('day');

    const uncompleteTasks = await this.tasksRepository
      .createQueryBuilder('task')
      .leftJoin('task.subtasks', 'subtask')
      .leftJoin('task.events', 'event')
      .leftJoin('task.recurringTasks', 'recurringTask')
      .where('task.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('task.completed = false')
      // .andWhere('task.time <= :maxTime', { maxTime })
      // .andWhere('task.energy <= :maxEnergy', { maxEnergy })
      .andWhere('(task.touchDate IS NULL OR task.touchDate != :currentDate)', {
        currentDate: currentDate,
      })
      .groupBy('task.id')
      .having(`
        COUNT(subtask.id) = 0 OR
        SUM(CASE WHEN subtask.completed = false THEN 1 ELSE 0 END) = 0
      `)
      .andHaving(`
        COUNT(event.id) = 0 OR
        SUM(CASE WHEN event.completed = false THEN 1 ELSE 0 END) = 0
      `)
      .andHaving(`
        COUNT(recurringTask.id) = 0 OR
        SUM(CASE WHEN recurringTask.permanentlyCompleted = false THEN 1 ELSE 0 END) = 0
      `)
      .getMany();

    const uncompleteEvents = await this.eventsRepository.find({
      where: { owner: { id: owner.id }, completed: false },
    });

    const activeRecurringTasks = await this.recurringTasksRepository.find({
      where: { owner: { id: owner.id }, permanentlyCompleted: false },
    });
    
    const uncompleteRecurringTasks = activeRecurringTasks.filter((task: RecurringTask) => {
      return !this.isRecurringTaskCompleted(task);
    });

    console.log('uncomplete tasks');
    console.log(uncompleteTasks);
    console.log('uncomplete events');
    console.log(uncompleteEvents);
    console.log('uncomplete recurring');
    console.log(uncompleteRecurringTasks);

    return [];
  }

  async getItemsWithPointsFiltered(owner: TaskManagerUser, maxTime: number, maxEnergy: number): Promise<CombinedTaskTypeArray> {
    return [];
  }
}

/*

const query = this.tasksRepository
  .createQueryBuilder('task')
  .leftJoin('task.subtasks', 'subtask')
  .where('task.ownerId = :ownerId', { ownerId: owner.id })
  .andWhere('task.completed = false')
  .andWhere('task.time <= :maxTime', { maxTime })
  .andWhere('task.energy <= :maxEnergy', { maxEnergy })
  .andWhere('(task.touchDate IS NULL OR task.touchDate != :currentDate)', {
    currentDate: currentDateInISO8601,
  })
  .groupBy('task.id')
  .having(`
    COUNT(subtask.id) = 0 OR
    SUM(CASE WHEN subtask.completed = false THEN 1 ELSE 0 END) = 0
  `);

const POINTINHERITANCE = 0.4; // 40%

private async updatePointsAndSubtasksPoints(currentTask: Task, allTasksOfOwner: Task[]): Promise<Task> {
    const parentTask: Task = allTasksOfOwner.find((task) => task.id === currentTask.parentTaskId);
    currentTask.points = await this.calculateTaskPoints(currentTask, parentTask);
    const savedTask: Task = await this.tasksRepository.save(currentTask);

    const subtasks: Task[] = allTasksOfOwner.filter((task) => task.parentTaskId === savedTask.id);
    
    for (const subtask of subtasks) {
      await this.updatePointsAndSubtasksPoints(subtask, allTasksOfOwner);
    }

    return savedTask; // return original task with points included
  }
  
  private async calculateTaskPoints(task: Task, parentTask: Task): Promise<number> {
    let points: number = 0;

    // base points calculation for the task
    points += task.energy;
    points += task.time;
    points += task.priority * 2;

    // check to see if the task has not been touched within a week
    let touchDate: Date = new Date(task.touchDate);
    let weekAgoDate: Date = new Date();
    weekAgoDate.setDate(new Date().getDate() - 7);
    if (touchDate < weekAgoDate) {
      points += 2;
    }

    // add points proportional to how close the due date is
    if (task.dueDate) {
      const dueDate: number = new Date(task.dueDate).getTime();
      const nowDate: number = new Date(new Date().toISOString().split('T')[0]).getTime();
      const difference: number = dueDate - nowDate;
      const daysDifference: number = Math.floor(difference / (1000 * 60 * 60 * 24));

      if (daysDifference >= 0) { // ensure due date is in future
        const daysDifference: number = Math.floor(difference / (1000 * 60 * 60 * 24));

        points += (4 / (daysDifference + 1)) * 5;
      } else {
        points += 30; // if task due date is overdue
      }
    }

    // inherit points from parent task
    if (parentTask) {
      const parentPoints: number = parentTask.points || 0;
      points += parentPoints * POINTINHERITANCE;
    }

    return Math.round(points);
  }

*/