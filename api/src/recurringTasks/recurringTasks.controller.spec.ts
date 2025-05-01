import { Test, TestingModule } from '@nestjs/testing';
import { RecurringTasksController } from './recurringTasks.controller';
import { RecurringTasksService } from './recurringTasks.service';
import { RecurringTask } from './recurringTask.entity';
import { CompleteRecurringTaskDto, CreateRecurringTaskDto, UpdateRecurringTaskDto } from './recurringTasks.dtos';

describe('RecurringTasksController', () => {
  let controller: RecurringTasksController;
  let service: RecurringTasksService;

  const mockUser = { id: 1 };
  const mockTask: RecurringTask = { id: 1 } as RecurringTask;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecurringTasksController],
      providers: [
        {
          provide: RecurringTasksService,
          useValue: {
            getRecurringTasks: jest.fn(),
            getRecurringTasksByCategory: jest.fn(),
            getRecurringTaskById: jest.fn(),
            createRecurringTask: jest.fn(),
            updateRecurringTask: jest.fn(),
            completeRecurringTask: jest.fn(),
            uncompleteRecurringTask: jest.fn(),
            deleteRecurringTask: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<RecurringTasksController>(RecurringTasksController);
    service = module.get<RecurringTasksService>(RecurringTasksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getRecurringTasks', () => {
    it('returns tasks from the service', async () => {
      (service.getRecurringTasks as jest.Mock).mockResolvedValue([mockTask]);
      const result = await controller.getRecurringTasks({ user: mockUser });
      expect(result).toEqual([mockTask]);
    });
  });

  describe('getRecurringTasksByCategory', () => {
    it('returns tasks by category', async () => {
      (service.getRecurringTasksByCategory as jest.Mock).mockResolvedValue([mockTask]);
      const result = await controller.getTasksRecurringByCategory({ user: mockUser }, 2);
      expect(result).toEqual([mockTask]);
    });
  });

  describe('getRecurringTaskById', () => {
    it('returns a specific task', async () => {
      (service.getRecurringTaskById as jest.Mock).mockResolvedValue(mockTask);
      const result = await controller.getRecurringTaskById({ user: mockUser }, 1);
      expect(result).toEqual(mockTask);
    });
  });

  describe('createRecurringTask', () => {
    it('creates a new recurring task', async () => {
      const dto: CreateRecurringTaskDto = { title: 'New', categoryId: 1 } as CreateRecurringTaskDto;
      (service.createRecurringTask as jest.Mock).mockResolvedValue(mockTask);
      const result = await controller.createRecurringTask({ user: mockUser }, dto);
      expect(result).toEqual(mockTask);
    });
  });

  describe('updateRecurringTask', () => {
    it('updates a recurring task', async () => {
      const dto: UpdateRecurringTaskDto = { title: 'Updated' } as UpdateRecurringTaskDto;
      (service.updateRecurringTask as jest.Mock).mockResolvedValue(mockTask);
      const result = await controller.updateRecurringTask({ user: mockUser }, 1, dto);
      expect(result).toEqual(mockTask);
    });
  });

  describe('completeRecurringTask', () => {
    it('completes a task', async () => {
      const dto: CompleteRecurringTaskDto = { date: '2025-04-30T14:00:00Z' } as CompleteRecurringTaskDto;
      (service.completeRecurringTask as jest.Mock).mockResolvedValue(mockTask);
      const result = await controller.completeRecurringTask({ user: mockUser }, 1, dto);
      expect(result).toEqual(mockTask);
    });
  });

  describe('uncompleteRecurringTask', () => {
    it('uncompletes a task', async () => {
      (service.uncompleteRecurringTask as jest.Mock).mockResolvedValue(mockTask);
      const result = await controller.uncompleteRecurringTask({ user: mockUser }, 1);
      expect(result).toEqual(mockTask);
    });
  });

  describe('deleteRecurringTask', () => {
    it('deletes a task', async () => {
      (service.deleteRecurringTask as jest.Mock).mockResolvedValue({ success: true });
      const result = await controller.deleteRecurringTask({ user: mockUser }, 1);
      expect(result).toEqual({ success: true });
    });
  });
});
