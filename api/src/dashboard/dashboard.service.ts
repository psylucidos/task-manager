import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { Task } from 'src/tasks/task.entity';
import { Event } from 'src/events/event.entity';
import { RecurringTaskCompletion } from 'src/recurringTasks/recurringTask.entity';

interface CompletionsQueryResult {
  date: string;
  count: string;
}

type CompletionsQueryResults = CompletionsQueryResult[];

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(RecurringTaskCompletion)
    private recurringTaskCompletionsRepository: Repository<RecurringTaskCompletion>,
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

  async findCompletions(owner: TaskManagerUser): Promise<[]> {
    const tasksQuery = this.tasksRepository
      .createQueryBuilder('task')
      .setParameter('timezone', 'Australia/Sydney')
      .select(`((task."dueDate" AT TIME ZONE :timezone)::date)::text`, 'date')
      .addSelect('COUNT(*)', 'count')
      .andWhere('task."dueDate" IS NOT NULL')
      .andWhere('task."ownerId"=:ownerId', { ownerId: owner.id })
      .groupBy(`((task."dueDate" AT TIME ZONE :timezone)::date)::text`)
      .orderBy(`((task."dueDate" AT TIME ZONE :timezone)::date)::text`);

    const tasks = await tasksQuery.getRawMany();

    const eventsQuery = this.eventsRepository
      .createQueryBuilder('event')
      .setParameter('timezone', 'Australia/Sydney')
      .select(`((event."startTime" AT TIME ZONE :timezone)::date)::text`, 'date')
      .addSelect('COUNT(*)', 'count')
      .andWhere('event."ownerId"=:ownerId', { ownerId: owner.id })
      .groupBy(`((event."startTime" AT TIME ZONE :timezone)::date)::text`)
      .orderBy(`((event."startTime" AT TIME ZONE :timezone)::date)::text`);

    const events = await eventsQuery.getRawMany();

    const recurringTasksCompletionsQuery = this.recurringTaskCompletionsRepository
      .createQueryBuilder('completion')
      .setParameter('timezone', 'Australia/Sydney')
      .select(`((completion."completedDate" AT TIME ZONE :timezone)::date)::text`, 'date')
      .addSelect('COUNT(*)', 'count')
      .andWhere('completion."ownerId"=:ownerId', { ownerId: owner.id })
      .groupBy(`((completion."completedDate" AT TIME ZONE :timezone)::date)::text`)
      .orderBy(`((completion."completedDate" AT TIME ZONE :timezone)::date)::text`);

    const recurringTaskCompletions = await recurringTasksCompletionsQuery.getRawMany();

    const dateCountMap = this.combineCountsGroupByDate(tasks, events, recurringTaskCompletions);
    console.log(dateCountMap);
    return [];
  }
}