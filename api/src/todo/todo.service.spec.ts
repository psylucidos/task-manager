import { Test, TestingModule } from '@nestjs/testing';
import { TodoService } from './todo.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from '../tasks/task.entity';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { Repository, TreeRepository } from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import dayjs from 'dayjs';

describe('TodoService', () => {
  let service: TodoService;
  let taskRepo: Repository<Task>;
  let taskTreeRepo: TreeRepository<Task>;
  let eventRepo: Repository<Event>;
  let recurringRepo: Repository<RecurringTask>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodoService,
        {
          provide: getRepositoryToken(Task),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Event),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(RecurringTask),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Task), // Mock TreeRepository
          useClass: TreeRepository,
        },
      ],
    }).compile();

    service = module.get<TodoService>(TodoService);
    taskRepo = module.get<Repository<Task>>(getRepositoryToken(Task));
    taskTreeRepo = module.get<TreeRepository<Task>>(getRepositoryToken(Task));
    eventRepo = module.get<Repository<Event>>(getRepositoryToken(Event));
    recurringRepo = module.get<Repository<RecurringTask>>(getRepositoryToken(RecurringTask));

    // Set up fake env variables
    process.env.POINTS_ENERGY_MULTIPLIER = '1';
    process.env.POINTS_TIME_MULTIPLIER = '1';
    process.env.POINTS_PRIORITY_MULTIPLIER = '1';
    process.env.POINTS_DUEDATE_MULTIPLIER = '1';
    process.env.POINTS_DUEDATE_OVERDUE = '5';
    process.env.POINTS_INHERITENCE = '0.5';
  });

  describe('findItemToDo', () => {
    const user: TaskManagerUser = {
      id: 1,
      timezone: 'UTC',
    } as TaskManagerUser;

    it('should return the top priority event if one is active', async () => {
      const mockEvent: Event = {
        id: 101,
        title: 'test',
        description: '',
        parentTask: null,
        parentTaskId: null,
        category: null,
        categoryId: null,
        owner: user,
        ownerId: user.id,
        startTime: dayjs().subtract(1, 'hour').toISOString(),
        endTime: dayjs().add(1, 'hour').toISOString(),
        completed: false,
        priority: 10,
      } as Event;

      jest.spyOn(eventRepo, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockEvent]),
      } as any);

      const result = await service.findItemToDo(user, 100, 100, [], [], []);
      expect(result).toEqual({
        type: 'event',
        item: mockEvent,
      });
    });

    it('should return the top scoring task if no events exist', async () => {
      jest.spyOn(eventRepo, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      } as any);

      const task: Task = {
        id: 1,
        title: 'test',
        description: '',
        touchDate: '',
        parentTask: null,
        parentTaskId: null,
        category: null,
        categoryId: null,
        completed: false,
        owner: user,
        ownerId: user.id,
        priority: 3,
        time: 2,
        energy: 2,
        dueDate: null,
        subtasks: [],
        events: [],
        recurringTasks: []
      } as Task;

      jest.spyOn(taskRepo, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([task]),
      } as any);

      jest.spyOn(taskTreeRepo, 'findAncestors').mockResolvedValue([task]);
      jest.spyOn(recurringRepo, 'createQueryBuilder').mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await service.findItemToDo(user, 10, 10, [], [], []);
      expect(result.type).toEqual('task');
      expect(result.item).toHaveProperty('points');
    });

    it('should return the top recurring task if no events or tasks are available', async () => {
      jest.spyOn(eventRepo, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      } as any);

      jest.spyOn(taskRepo, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      } as any);

      const recurringTask: RecurringTask = {
        id: 200,
        title: 'test',
        description: '',
        interval: 'daily',
        touchDate: '',
        parentTask: null,
        parentTaskId: null,
        category: null,
        categoryId: null,
        startDate: dayjs().subtract(1, 'day').toISOString(),
        completed: false,
        permanentlyCompleted: false,
        completions: [],
        energy: 2,
        time: 2,
        priority: 3,
        owner: user,
        ownerId: user.id,
      } as RecurringTask;

      jest.spyOn(recurringRepo, 'createQueryBuilder').mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([recurringTask]),
      } as any);

      jest.spyOn<any, any>(service, 'getPointsForRecurringTask').mockResolvedValue(10);

      const result = await service.findItemToDo(user, 10, 10, [], [], []);
      expect(result.type).toEqual('recurring');
      expect(result.item).toHaveProperty('points');
    });

    it('should return type none when nothing is available', async () => {
      jest.spyOn(eventRepo, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      } as any);

      jest.spyOn(taskRepo, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      } as any);

      jest.spyOn(recurringRepo, 'createQueryBuilder').mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await service.findItemToDo(user, 10, 10, [], [], []);
      expect(result).toEqual({
        type: 'none',
        item: null,
      });
    });
  });
});
