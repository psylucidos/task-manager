import { Test, TestingModule } from '@nestjs/testing';
import { NormalizedTasksController } from './tasks.controller';
import { NormalizedTasksService } from './tasks.service';
import { AuthGuard } from '@nestjs/passport';
import { ExecutionContext } from '@nestjs/common';
import { CreateTaskDto, NormalizedTask, RequirmentsDto, UpdateTaskDto } from './tasks.dtos';
import { Task } from './task.entity';

const mockUser = { id: 1 };

const mockRequest = {
  user: mockUser,
};

describe('NormalizedTasksController', () => {
  let controller: NormalizedTasksController;
  let service: NormalizedTasksService;

  const mockNormalizedTasksService = {
    getTasksNormalized: jest.fn(),
    getTasksNormalizedByCategory: jest.fn(),
    getTaskByIdNormalized: jest.fn(),
    createTaskNormalized: jest.fn(),
    updateTaskNormalized: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NormalizedTasksController],
      providers: [{ provide: NormalizedTasksService, useValue: mockNormalizedTasksService }],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({
        canActivate: (context: ExecutionContext) => {
          context.switchToHttp().getRequest().user = mockUser;
          return true;
        },
      })
      .compile();

    controller = module.get<NormalizedTasksController>(NormalizedTasksController);
    service = module.get<NormalizedTasksService>(NormalizedTasksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should get all normalized tasks', async () => {
    const tasks = [{ id: 1 }, { id: 2 }] as NormalizedTask[];
    mockNormalizedTasksService.getTasksNormalized.mockResolvedValue(tasks);
    expect(await controller.getTasks(mockRequest)).toEqual(tasks);
  });

  it('should get normalized tasks by category', async () => {
    const tasks = [{ id: 1 }] as NormalizedTask[];
    mockNormalizedTasksService.getTasksNormalizedByCategory.mockResolvedValue(tasks);
    expect(await controller.getTasksByCategory(mockRequest, 3)).toEqual(tasks);
  });

  it('should get task by id', async () => {
    const task = { id: 1 } as NormalizedTask;
    mockNormalizedTasksService.getTaskByIdNormalized.mockResolvedValue(task);
    expect(await controller.getTaskById(mockRequest, 1)).toEqual(task);
  });

  it('should create a new task', async () => {
    const taskDto: CreateTaskDto = {
      title: 'New Task',
      description: '',
      categoryId: null,
      energy: 3,
      time: 30,
      priority: 2,
    };
    const task = { id: 1 } as NormalizedTask;
    mockNormalizedTasksService.createTaskNormalized.mockResolvedValue(task);
    expect(await controller.createTask(mockRequest, taskDto)).toEqual(task);
  });

  it('should update an existing task', async () => {
    const updateDto: UpdateTaskDto = { completed: true };
    const task = { id: 1 } as NormalizedTask;
    mockNormalizedTasksService.updateTaskNormalized.mockResolvedValue(task);
    expect(await controller.updateTask(mockRequest, 1, updateDto)).toEqual(task);
  });
});
