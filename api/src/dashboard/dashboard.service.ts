import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { Task } from 'src/tasks/task.entity';
import { Event } from 'src/events/event.entity';
import { RecurringTask, RecurringTaskCompletion } from 'src/recurringTasks/recurringTask.entity';
import { RecurringTasksService } from 'src/recurringTasks/recurringTasks.service';
import dayjs, { Dayjs } from 'dayjs';

interface CompletionsQueryResult {
  date: string;
  count: string;
}

interface DateWithCountObject {
  date: string;
  count: number;
}

type CompletionsQueryResults = CompletionsQueryResult[];

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(RecurringTask)
    private recurringTaskRepository: Repository<RecurringTask>,
    @InjectRepository(RecurringTaskCompletion)
    private recurringTaskCompletionsRepository: Repository<RecurringTaskCompletion>,
    private readonly recurringTasksService: RecurringTasksService,
  ) {}

  private combineCountsGroupByDate(
    tasks: CompletionsQueryResults, 
    events: CompletionsQueryResults,
    recurringTasks: CompletionsQueryResults
  ): object {
    let map = {};
    const flattenQueryResults = (arr: CompletionsQueryResults) => {
      for (let i = 0; i < arr.length; i += 1) {
        if(map[arr[i].date] !== undefined) {
          map[arr[i].date] += Number(arr[i].count);
        } else {
          map[arr[i].date] = Number(arr[i].count);
        }
      }
    }
    flattenQueryResults(tasks);
    flattenQueryResults(events);
    flattenQueryResults(recurringTasks);

    return map;
  }

  private createCompletionArrayFromRange(timezone: string, completionMap: object, startDate: Dayjs, endDate: Dayjs): object[] {
    const localStartDate = dayjs.utc(startDate).tz(timezone);
    const localEndDate = dayjs.utc(endDate).tz(timezone);
    let currentDate = localStartDate;
    let completionArr = [];

    while (currentDate.isSameOrBefore(localEndDate)) {
      const currentDateString = currentDate.format('YYYY-MM-DD');
      completionArr.push({
        date: currentDateString,
        completions: completionMap[currentDateString] ?? 0,
      });
      currentDate = currentDate.add(1, 'day');
    }

    return completionArr;
  }

  async getCompletions(owner: TaskManagerUser, startDate: Dayjs, endDate: Dayjs): Promise<object[]> {
    const tasksQuery = this.tasksRepository
      .createQueryBuilder('task')
      .setParameter('timezone', owner.timezone)
      .select(`((task."completedDate" AT TIME ZONE :timezone)::date)::text`, 'date')
      .addSelect('COUNT(*)', 'count')
      .andWhere('task."completedDate" IS NOT NULL')
      .andWhere('task."ownerId"=:ownerId', { ownerId: owner.id })
      .groupBy(`((task."completedDate" AT TIME ZONE :timezone)::date)::text`)
      .orderBy(`((task."completedDate" AT TIME ZONE :timezone)::date)::text`);

    const tasks = await tasksQuery.getRawMany();

    const eventsQuery = this.eventsRepository
      .createQueryBuilder('event')
      .setParameter('timezone', owner.timezone)
      .select(`((event."completedDate" AT TIME ZONE :timezone)::date)::text`, 'date')
      .addSelect('COUNT(*)', 'count')
      .andWhere('event."completedDate" IS NOT NULL')
      .andWhere('event."ownerId"=:ownerId', { ownerId: owner.id })
      .groupBy(`((event."completedDate" AT TIME ZONE :timezone)::date)::text`)
      .orderBy(`((event."completedDate" AT TIME ZONE :timezone)::date)::text`);

    const events = await eventsQuery.getRawMany();

    const recurringTasksCompletionsQuery = this.recurringTaskCompletionsRepository
      .createQueryBuilder('completion')
      .setParameter('timezone', owner.timezone)
      .select(`((completion."completedDate" AT TIME ZONE :timezone)::date)::text`, 'date')
      .addSelect('COUNT(*)', 'count')
      .andWhere('completion."ownerId"=:ownerId', { ownerId: owner.id })
      .groupBy(`((completion."completedDate" AT TIME ZONE :timezone)::date)::text`)
      .orderBy(`((completion."completedDate" AT TIME ZONE :timezone)::date)::text`);

    const recurringTaskCompletions = await recurringTasksCompletionsQuery.getRawMany();

    const dateCountMap = this.combineCountsGroupByDate(tasks, events, recurringTaskCompletions);
    return this.createCompletionArrayFromRange(owner.timezone, dateCountMap, startDate, endDate);
  }

  async getOpenTasksByDays(owner: TaskManagerUser, startDate: Dayjs, endDate: Dayjs): Promise<object[]> {
    const endDateLocalTime = endDate.tz(owner.timezone);
    let currentDateLocalTime = startDate.tz(owner.timezone);
    let dataArr: DateWithCountObject[] = [];

    const tasks = await this.tasksRepository.find({
      where: {
        owner: { id: owner.id },
        createdDate: LessThan(endDate.toISOString())
      },
    });

    const events = await this.eventsRepository.find({
      where: {
        owner: { id: owner.id },
        createdDate: LessThan(endDate.toISOString())
      },
    });

    const recurringTasks = await this.recurringTaskRepository.find({
      where: {
        owner: { id: owner.id },
        createdDate: LessThan(endDate.toISOString())
      },
      relations: ['completions']
    });

    while (currentDateLocalTime.isSameOrBefore(endDateLocalTime)) {
      const tasksOpenOnCurrentDate: number = tasks.reduce<number>((acc: number, task: Task) => {
        const notCompleted = task.completedDate
          ? dayjs.utc(task.completedDate).isAfter(endDate.utc())
          : true;
        const createdBeforeCurrentDate = dayjs.utc(task.createdDate).isSameOrBefore(currentDateLocalTime.utc());
        return acc + Number(notCompleted && createdBeforeCurrentDate);
      }, 0);

      const eventsOpenOnCurrentDate: number = events.reduce<number>((acc: number, event: Event) => {
        const notCompleted = event.completedDate
          ? dayjs.utc(event.completedDate).isAfter(endDate.utc())
          : true;
        const createdBeforeCurrentDate = dayjs.utc(event.createdDate).isSameOrBefore(currentDateLocalTime.utc());
        return acc + Number(notCompleted && createdBeforeCurrentDate);
      }, 0);

      const recurringTasksOpenOnCurrentDate: number = recurringTasks.reduce<number>((acc: number, task: RecurringTask) => {
        const notPermanentlyCompleted = task.permanentlyCompletedDate
          ? dayjs.utc(task.permanentlyCompletedDate).isAfter(endDate.utc())
          : true;
        
        if (notPermanentlyCompleted) {
          let notCompleted: boolean;
          if (task.interval === 'daily') {
            // if the task is daily, make sure to calculate the completion status based off the due date
            // as it may not be today given that 'selectedDays' option
            const dueDate = this.recurringTasksService.getRecurringTaskDueDate(task, currentDateLocalTime.utc().toISOString(), owner.timezone).toISOString()
            notCompleted = !this.recurringTasksService.isRecurringTaskCompleted(task, owner.timezone, currentDateLocalTime.utc().toISOString(), dueDate);
          } else {
            notCompleted = !this.recurringTasksService.isRecurringTaskCompleted(task, owner.timezone);
          }
          const createdBeforeCurrentDate = dayjs.utc(task.createdDate).isSameOrBefore(currentDateLocalTime.utc());
          return acc + Number(notCompleted && createdBeforeCurrentDate);
        } else {
          return acc;
        }
      }, 0);
      
      const currentDateString = currentDateLocalTime.format('YYYY-MM-DD');
      
      dataArr.push({
        date: currentDateString,
        count: tasksOpenOnCurrentDate + eventsOpenOnCurrentDate + recurringTasksOpenOnCurrentDate,
      });
      currentDateLocalTime = currentDateLocalTime.add(1, 'day');
    }

    return dataArr;
  }
}