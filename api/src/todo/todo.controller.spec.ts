import { Test, TestingModule } from '@nestjs/testing';
import { TodoController } from './todo.controller';
import { TodoService } from './todo.service';
import { TodoDto } from './todo.dtos';
import { Task } from '../tasks/task.entity';

describe('TodoController', () => {
  let controller: TodoController;
  let service: TodoService;

  const mockTodoService = {
    findItemToDo: jest.fn(),
  };

  const mockUser = { id: 1, timezone: 'UTC' };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodoController],
      providers: [
        {
          provide: TodoService,
          useValue: mockTodoService,
        },
      ],
    }).compile();

    controller = module.get<TodoController>(TodoController);
    service = module.get<TodoService>(TodoService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getTaskTodoFiltered', () => {
    it('should return the result of todoService.findItemToDo', async () => {
      const dto: TodoDto = {
        time: 60,
        energy: 3,
        excludedEventIds: [1],
        excludedTaskIds: [2],
        excludedRecurringTaskIds: [3],
      };

      const expectedResponse = {
        type: 'task',
        item: new Task(),
      };

      mockTodoService.findItemToDo.mockResolvedValue(expectedResponse);

      const result = await controller.getTaskTodoFiltered({ user: mockUser }, dto);

      expect(service.findItemToDo).toHaveBeenCalledWith(
        mockUser,
        dto.time,
        dto.energy,
        dto.excludedEventIds,
        dto.excludedTaskIds,
        dto.excludedRecurringTaskIds,
      );

      expect(result).toEqual(expectedResponse);
    });
  });
});
