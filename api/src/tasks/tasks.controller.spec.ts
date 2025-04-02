import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task } from './task.entity';

describe('TasksController', () => {
  let controller: TasksController;
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: {
            createTask: jest.fn(),
            getUncompletedTasks: jest.fn(),
            getTaskById: jest.fn(),
            updateTask: jest.fn(),
            deleteTask: jest.fn(),
            touchTask: jest.fn(),
            completeTask: jest.fn(),
            getCompletedTasks: jest.fn(),
            getTaskPoints: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createTask', () => {
    it('should create a new task', async () => {
      const taskData: Partial<Task> = { title: 'Test Task', energy: 10, time: 20, priority: 1 };
      const createdTask: Task = {
        id: 1,
        title: 'Test Task',
        energy: 10,
        time: 20,
        priority: 1,
        category: 'uncategorized',
        completed: false,
        touchDate: '',
        dueDate: null,
        parentTaskId: null,
        parentTask: null,
        subtasks: [],
        points: 0,
        owner: { id: 1 } as any, // Mocked owner
      };
      (service.createTask as jest.Mock).mockResolvedValue(createdTask);
      const result = await controller.createTask({ user: { id: 1 } }, taskData);
      expect(result).toEqual(createdTask);
    });
  });

  describe('getTasks', () => {
    it('should get tasks', async () => {
      const tasks: Task[] = [
        {
          id: 1,
          title: 'Test Task',
          energy: 10,
          time: 20,
          priority: 1,
          category: 'uncategorized',
          completed: false,
          touchDate: '',
          dueDate: null,
          parentTaskId: null,
          parentTask: null,
          subtasks: [],
          points: 0,
          owner: { id: 1 } as any, // Mocked owner
        },
      ];
      (service.getUncompletedTasks as jest.Mock).mockResolvedValue(tasks);
      const result = await controller.getTasks({ user: { id: 1 } });
      expect(result).toEqual(tasks);
    });
  });

  describe('getTaskById', () => {
    it('should get a task by ID', async () => {
      const task: Task = {
        id: 1,
        title: 'Test Task',
        energy: 10,
        time: 20,
        priority: 1,
        category: 'uncategorized',
        completed: false,
        touchDate: '',
        dueDate: null,
        parentTaskId: null,
        parentTask: null,
        subtasks: [],
        points: 0,
        owner: { id: 1 } as any, // Mocked owner
      };
      (service.getTaskById as jest.Mock).mockResolvedValue(task);
      const result = await controller.getTaskById({ user: { id: 1 } }, 1);
      expect(result).toEqual(task);
    });
  });

  describe('updateTask', () => {
    it('should update a task', async () => {
      const taskData: Partial<Task> = { title: 'Updated Task' };
      const updatedTask: Task = {
        id: 1,
        title: 'Updated Task',
        energy: 10,
        time: 20,
        priority: 1,
        category: 'uncategorized',
        completed: false,
        touchDate: '',
        dueDate: null,
        parentTaskId: null,
        parentTask: null,
        subtasks: [],
        points: 0,
        owner: { id: 1 } as any, // Mocked owner
      };
      (service.updateTask as jest.Mock).mockResolvedValue(updatedTask);
      const result = await controller.updateTask({ user: { id: 1 } }, 1, taskData);
      expect(result).toEqual(updatedTask);
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', async () => {
      (service.deleteTask as jest.Mock).mockResolvedValue(null);
      await controller.deleteTask({ user: { id: 1 } }, 1);
      expect(service.deleteTask).toHaveBeenCalledWith(1, { id: 1 });
    });
  });

  describe('touchTask', () => {
    it('should touch a task', async () => {
      const touchedTask: Task = {
        id: 1,
        title: 'Test Task',
        energy: 10,
        time: 20,
        priority: 1,
        category: 'uncategorized',
        completed: false,
        touchDate: new Date().toISOString().split('T')[0],
        dueDate: null,
        parentTaskId: null,
        parentTask: null,
        subtasks: [],
        points: 0,
        owner: { id: 1 } as any, // Mocked owner
      };
      (service.touchTask as jest.Mock).mockResolvedValue(touchedTask);
      const result = await controller.touchTask({ user: { id: 1 } }, 1);
      expect(result).toEqual(touchedTask);
    });
  });

  describe('completeTask', () => {
    it('should complete a task', async () => {
      const completedTask: Task = {
        id: 1,
        title: 'Test Task',
        energy: 10,
        time: 20,
        priority: 1,
        category: 'uncategorized',
        completed: true,
        touchDate: new Date().toISOString().split('T')[0],
        dueDate: null,
        parentTaskId: null,
        parentTask: null,
        subtasks: [],
        points: 0,
        owner: { id: 1 } as any, // Mocked owner
      };
      (service.completeTask as jest.Mock).mockResolvedValue(completedTask);
      const result = await controller.completeTask({ user: { id: 1 } }, 1);
      expect(result).toEqual(completedTask);
    });
  });

  describe('getCompletedTasks', () => {
    it('should get completed tasks', async () => {
      const tasks: Task[] = [
        {
          id: 1,
          title: 'Test Task',
          energy: 10,
          time: 20,
          priority: 1,
          category: 'uncategorized',
          completed: true,
          touchDate: '',
          dueDate: null,
          parentTaskId: null,
          parentTask: null,
          subtasks: [],
          points: 0,
          owner: { id: 1 } as any, // Mocked owner
        },
      ];
      (service.getCompletedTasks as jest.Mock).mockResolvedValue(tasks);
      const result = await controller.getCompletedTasks({ user: { id: 1 } });
      expect(result).toEqual(tasks);
    });
  });

  describe('getTaskPoints', () => {
    it('should get task points', async () => {
      (service.getTaskPoints as jest.Mock).mockResolvedValue(10);
      const result = await controller.getTaskPoints({ user: { id: 1 } }, 1);
      expect(result).toEqual(10);
    });
  });
});