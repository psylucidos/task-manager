import { Test, TestingModule } from '@nestjs/testing';
import { NormalizedTasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

const mockRepo = () => ({
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  delete: jest.fn(),
  update: jest.fn(),
});

describe('NormalizedTasksService', () => {
  let service: NormalizedTasksService;
  let taskRepo: ReturnType<typeof mockRepo>;
  let userRepo: ReturnType<typeof mockRepo>;
  let categoryRepo: ReturnType<typeof mockRepo>;
  let eventRepo: ReturnType<typeof mockRepo>;
  let recurringTaskRepo: ReturnType<typeof mockRepo>;

  const mockUser = { id: 1 };
  const mockTask = {
    id: 1,
    subtasks: [],
    points: 5,
    energy: 1,
    time: 1,
    priority: 1,
    touchDate: new Date().toISOString(),
    completed: false
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NormalizedTasksService,
        { provide: getRepositoryToken(Task), useFactory: mockRepo },
        { provide: getRepositoryToken(TaskManagerUser), useFactory: mockRepo },
        { provide: getRepositoryToken(Category), useFactory: mockRepo },
        { provide: getRepositoryToken(Event), useFactory: mockRepo },
        { provide: getRepositoryToken(RecurringTask), useFactory: mockRepo },
      ],
    }).compile();

    service = module.get(NormalizedTasksService);
    taskRepo = module.get(getRepositoryToken(Task));
    userRepo = module.get(getRepositoryToken(TaskManagerUser));
    categoryRepo = module.get(getRepositoryToken(Category));
    eventRepo = module.get(getRepositoryToken(Event));
    recurringTaskRepo = module.get(getRepositoryToken(RecurringTask));
  });

  it('should create task if user exists and no circular dependency', async () => {
    const taskData = { energy: 1, time: 1, priority: 1 };

    userRepo.findOneBy.mockResolvedValue(mockUser);
    taskRepo.create.mockReturnValue(mockTask);
    taskRepo.find.mockResolvedValue([]);
    jest.spyOn<any, any>(service, 'checkIfDependencyCircular').mockResolvedValue(false);
    taskRepo.save.mockResolvedValue(mockTask);
    taskRepo.findOne.mockResolvedValue({ ...mockTask, subtasks: [], category: {} });

    const result = await service.createTaskNormalized(mockUser as TaskManagerUser, taskData);
    expect(result).toHaveProperty('id');
  });

  it('should throw if user not found during task creation', async () => {
    userRepo.findOneBy.mockResolvedValue(null);
    await expect(service.createTaskNormalized(mockUser as TaskManagerUser, {})).rejects.toThrow(NotFoundException);
  });

  it('should get normalized tasks', async () => {
    taskRepo.find.mockResolvedValue([{ ...mockTask, category: {}, subtasks: [] }]);
    const tasks = await service.getTasksNormalized(mockUser as TaskManagerUser);
    expect(tasks.length).toBeGreaterThan(0);
  });

  it('should get task by id', async () => {
    taskRepo.findOne.mockResolvedValue({ ...mockTask, subtasks: [], category: {} });
    await expect(service.getTaskByIdNormalized(mockUser as TaskManagerUser, 1)).resolves.toHaveProperty('id');
  });

  it('should throw if task not found by id', async () => {
    taskRepo.findOne.mockResolvedValue(null);
    await expect(service.getTaskByIdNormalized(mockUser as TaskManagerUser, 1)).rejects.toThrow(NotFoundException);
  });

  it('should throw if circular dependency detected on update', async () => {
    const updateData = { completed: false };
    taskRepo.findOne.mockResolvedValue({ ...mockTask, subtasks: [] });
    taskRepo.find.mockResolvedValue([]);
    jest.spyOn<any, any>(service, 'checkIfDependencyCircular').mockResolvedValue(true);

    await expect(service.updateTaskNormalized(mockUser as TaskManagerUser, 1, updateData)).rejects.toThrow(ForbiddenException);
  });

  it('should throw if completing task with uncompleted subtasks', async () => {
    const updateData = { completed: true };
    taskRepo.findOne.mockResolvedValue({
      ...mockTask,
      subtasks: [{ completed: false }],
    });

    await expect(service.updateTaskNormalized(mockUser as TaskManagerUser, 1, updateData)).rejects.toThrow(ForbiddenException);
  });

  it('should throw if updating non-existent task', async () => {
    taskRepo.findOne.mockResolvedValue(null);
    await expect(service.updateTaskNormalized(mockUser as TaskManagerUser, 1, {})).rejects.toThrow(NotFoundException);
  });

  it('should delete task if exists', async () => {
    taskRepo.findOne.mockResolvedValue(mockTask);
    taskRepo.delete.mockResolvedValue({ affected: 1 });

    const result = await service.deleteTask(mockUser as TaskManagerUser, 1);
    expect(result).toHaveProperty('affected');
  });

  it('should throw when deleting non-existent task', async () => {
    taskRepo.findOne.mockResolvedValue(null);
    await expect(service.deleteTask(mockUser as TaskManagerUser, 1)).rejects.toThrow(NotFoundException);
  });

  it('should get tasks by category', async () => {
    categoryRepo.findOneBy.mockResolvedValue({ id: 1 });
    taskRepo.find.mockResolvedValue([{ ...mockTask, category: {}, subtasks: [] }]);

    const result = await service.getTasksNormalizedByCategory(mockUser as TaskManagerUser, 1);
    expect(result.length).toBeGreaterThan(0);
  });

  it('should throw when category not found for getTasksByCategory', async () => {
    categoryRepo.findOneBy.mockResolvedValue(null);
    await expect(service.getTasksNormalizedByCategory(mockUser as TaskManagerUser, 1)).rejects.toThrow(NotFoundException);
  });
});
