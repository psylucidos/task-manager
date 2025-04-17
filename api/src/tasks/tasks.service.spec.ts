import { Test, TestingModule } from '@nestjs/testing';
import { TasksService, NormalizedTasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Repository } from 'typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

const mockTaskRepo = () => ({
  findOne: jest.fn(),
  find: jest.fn(),
  findOneBy: jest.fn(),
  delete: jest.fn(),
  manager: {
    getTreeRepository: jest.fn().mockReturnValue({
      findTrees: jest.fn(),
    }),
  },
  create: jest.fn(),
  save: jest.fn(),
});

const mockUserRepo = () => ({
  findOneBy: jest.fn(),
});

const mockCategoryRepo = () => ({
  findOneBy: jest.fn(),
});

describe('TasksService', () => {
  let service: TasksService;
  let repo: ReturnType<typeof mockTaskRepo>;
  const mockUser = { id: 1 };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getRepositoryToken(Task), useFactory: mockTaskRepo },
      ],
    }).compile();

    service = module.get(TasksService);
    repo = module.get(getRepositoryToken(Task));
  });

  it('should get task tree', async () => {
    const tasks = [{ id: 1 }];
    repo.manager.getTreeRepository().findTrees.mockResolvedValue(tasks);
    await expect(service.getTaskTrees(mockUser as TaskManagerUser)).resolves.toEqual(tasks);
  });

  it('should get task with most points', async () => {
    const task = { id: 2 };
    repo.findOne.mockResolvedValue(task);
    await expect(service.getTaskWithMostPoints(mockUser as TaskManagerUser)).resolves.toEqual(task);
  });

  it('should get task with most points (filtered)', async () => {
    const task = { id: 3 };
    repo.findOne.mockResolvedValue(task);
    await expect(service.getTaskWithMostPointsFiltered(mockUser as TaskManagerUser, 2, 1)).resolves.toEqual(task);
  });

  it('should delete task if exists', async () => {
    repo.findOne.mockResolvedValue({ id: 1 });
    repo.delete.mockResolvedValue({ affected: 1 });
    await expect(service.deleteTask(mockUser as TaskManagerUser, 1)).resolves.toEqual({ affected: 1 });
  });

  it('should throw when deleting non-existent task', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.deleteTask(mockUser as TaskManagerUser, 1)).rejects.toThrow(NotFoundException);
  });
});

describe('NormalizedTasksService', () => {
  let service: NormalizedTasksService;
  let taskRepo: ReturnType<typeof mockTaskRepo>;
  let userRepo: ReturnType<typeof mockUserRepo>;
  let categoryRepo: ReturnType<typeof mockCategoryRepo>;

  const mockUser = { id: 1 };
  const task = { id: 1, subtasks: [], points: 5, energy: 1, time: 1, priority: 1, touchDate: new Date().toISOString() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NormalizedTasksService,
        { provide: getRepositoryToken(Task), useFactory: mockTaskRepo },
        { provide: getRepositoryToken(TaskManagerUser), useFactory: mockUserRepo },
        { provide: getRepositoryToken(Category), useFactory: mockCategoryRepo },
      ],
    }).compile();

    service = module.get(NormalizedTasksService);
    taskRepo = module.get(getRepositoryToken(Task));
    userRepo = module.get(getRepositoryToken(TaskManagerUser));
    categoryRepo = module.get(getRepositoryToken(Category));
  });

  it('should create task if user exists and no circular dependency', async () => {
    const taskData = { energy: 1, time: 1, priority: 1 };
    userRepo.findOneBy.mockResolvedValue(mockUser);
    taskRepo.create.mockReturnValue(task);
    taskRepo.find.mockResolvedValue([]);
    jest.spyOn<any, any>(service, 'checkIfDependencyCircular').mockResolvedValue(false);
    taskRepo.save.mockResolvedValue(task);
    taskRepo.findOne.mockResolvedValue({ ...task, subtasks: [] });

    await expect(service.createTaskNormalized(mockUser as TaskManagerUser, taskData)).resolves.toHaveProperty('id');
  });

  it('should throw if user not found during task creation', async () => {
    userRepo.findOneBy.mockResolvedValue(null);
    await expect(service.createTaskNormalized(mockUser as TaskManagerUser, {})).rejects.toThrow(NotFoundException);
  });

  it('should get normalized tasks', async () => {
    taskRepo.find.mockResolvedValue([{ ...task, category: {}, subtasks: [] }]);
    const tasks = await service.getTasksNormalized(mockUser as TaskManagerUser);
    expect(tasks.length).toBeGreaterThan(0);
  });

  it('should get task by id', async () => {
    taskRepo.findOne.mockResolvedValue({ ...task, subtasks: [], category: {} });
    await expect(service.getTaskByIdNormalized(mockUser as TaskManagerUser, 1)).resolves.toHaveProperty('id');
  });

  it('should throw if task not found by id', async () => {
    taskRepo.findOne.mockResolvedValue(null);
    await expect(service.getTaskByIdNormalized(mockUser as TaskManagerUser, 1)).rejects.toThrow(NotFoundException);
  });

  it('should throw if circular dependency detected on update', async () => {
    const updateData = { completed: false };
    taskRepo.findOne.mockResolvedValue({ ...task, subtasks: [], completed: false });
    taskRepo.find.mockResolvedValue([]);
    jest.spyOn<any, any>(service, 'checkIfDependencyCircular').mockResolvedValue(true);
    await expect(service.updateTaskNormalized(mockUser as TaskManagerUser, 1, updateData)).rejects.toThrow(ForbiddenException);
  });

  it('should throw if completing task with uncompleted subtasks', async () => {
    const updateData = { completed: true };
    taskRepo.findOne.mockResolvedValue({
      ...task,
      subtasks: [{ completed: false }],
      completed: false,
    });
    await expect(service.updateTaskNormalized(mockUser as TaskManagerUser, 1, updateData)).rejects.toThrow(ForbiddenException);
  });

  it('should throw if updating non-existent task', async () => {
    taskRepo.findOne.mockResolvedValue(null);
    await expect(service.updateTaskNormalized(mockUser as TaskManagerUser, 1, {})).rejects.toThrow(NotFoundException);
  });
});
