import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './task.entity';
import { Repository } from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';

describe('TasksService', () => {
  let service: TasksService;
  let tasksRepository: Repository<Task>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: {
            create: jest.fn().mockReturnValue({}),
            save: jest.fn().mockImplementation((task) => Promise.resolve(task)),
            find: jest.fn().mockReturnValue([]),
            update: jest.fn().mockImplementation((id, updateData) => Promise.resolve()),
            delete: jest.fn().mockImplementation((id) => Promise.resolve()),
            findOne: jest.fn().mockImplementation((options) => Promise.resolve(null)),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    tasksRepository = module.get<Repository<Task>>(getRepositoryToken(Task));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createTask', () => {
    it('should create a new task', async () => {
      const taskData: Partial<Task> = { title: 'Test Task', energy: 10, time: 20, priority: 1 };
      const owner: TaskManagerUser = { id: 1 } as TaskManagerUser; // Mocked owner
      const createdTask: Partial<Task> = {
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
        owner: { id: 1 } as any
      };
      (tasksRepository.create as jest.Mock).mockReturnValue(createdTask);
      (tasksRepository.save as jest.Mock).mockResolvedValue(createdTask);
      const result: Task = await service.createTask(taskData, owner);
      expect(result).toEqual(createdTask);
      expect(result.points).toEqual(20);
    });

    it('should assign the correct points to a subtask', async () => {
      const taskData: Partial<Task> = { title: 'Test Task', energy: 10, time: 20, priority: 1 };
      const owner: TaskManagerUser = { id: 1 } as TaskManagerUser; // Mocked owner
      const createdTask: Partial<Task> = {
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
        owner: { id: 1 } as any
      };

      (tasksRepository.find as jest.Mock).mockReturnValue([createdTask]);
      (tasksRepository.create as jest.Mock).mockReturnValue(createdTask);
      (tasksRepository.save as jest.Mock).mockResolvedValue(createdTask);

      const result: Task = await service.createTask(taskData, owner);
      expect(result).toEqual(createdTask);
      expect(result.points).toEqual(20);

      const subtaskData: Partial<Task> = { title: 'Test Task', energy: 10, time: 20, priority: 1 };
      const createdSubtask: Partial<Task> = {
        id: 2,
        title: 'Test Task child',
        energy: 10,
        time: 20,
        priority: 3,
        category: 'uncategorized',
        completed: false,
        touchDate: '',
        dueDate: null,
        parentTaskId: 1,
        owner: { id: 1 } as any
      };

      (tasksRepository.find as jest.Mock).mockReturnValue([createdTask, createdSubtask]);
      (tasksRepository.create as jest.Mock).mockReturnValue(createdSubtask);
      (tasksRepository.save as jest.Mock).mockResolvedValue(createdSubtask);

      const subtaskResult: Task = await service.createTask(subtaskData, owner);
      expect(subtaskResult).toEqual(createdSubtask);
      expect(subtaskResult.points).toEqual(24);
    });

    it('should not allow circular dependencies', async () => {
      const existingTasks: Partial<Task>[] = [
        {
          id: 1,
          title: 'A',
          energy: 10,
          time: 20,
          priority: 1,
          category: 'uncategorized',
          completed: false,
          touchDate: '',
          dueDate: null,
          parentTaskId: 2,
          owner: { id: 1 } as any, // Mocked owner
        },
        {
          id: 2,
          title: 'B',
          energy: 10,
          time: 20,
          priority: 1,
          category: 'uncategorized',
          completed: false,
          touchDate: '',
          dueDate: null,
          parentTaskId: 3,
          owner: { id: 1 } as any, // Mocked owner
        },
      ]
      const taskData: Partial<Task> = { title: 'Test Task', energy: 10, time: 20, priority: 1, parentTaskId: 1 };
      const owner: TaskManagerUser = { id: 1 } as TaskManagerUser;
      const createdTask: Partial<Task> = {
        id: 1,
        title: 'Test Task',
        energy: 10,
        time: 20,
        priority: 1,
        category: 'uncategorized',
        completed: false,
        touchDate: '',
        dueDate: null,
        parentTaskId: 1,
        owner: { id: 1 } as any
      };
      (tasksRepository.find as jest.Mock).mockResolvedValue(existingTasks);
      (tasksRepository.create as jest.Mock).mockReturnValue(createdTask);
      (tasksRepository.save as jest.Mock).mockResolvedValue(createdTask);
      await expect(service.createTask(taskData, owner)).rejects.toThrow('Cannot create task! Circular dependency detected!');
    });
  });

  describe('getTasks', () => {
    it('should get tasks', async () => {
      const owner: TaskManagerUser = { id: 1 } as TaskManagerUser; // Mocked owner
      const tasks: Partial<Task>[] = [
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
          owner: { id: 1 } as any, // Mocked owner
        },
      ];
      (tasksRepository.find as jest.Mock).mockResolvedValue(tasks);
      const result: Task[] = await service.getTasks(owner);
      expect(result).toEqual(tasks);
    });
  });

  describe('getUncompletedTasks', () => {
    it('should get uncompleted tasks', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const tasks: Partial<Task>[] = [
        {
          id: 2,
          title: 'Test Task 2',
          energy: 10,
          time: 20,
          priority: 1,
          category: 'uncategorized',
          completed: false,
          touchDate: '',
          dueDate: null,
          parentTaskId: null,
          owner: { id: 1 } as any, // Mocked owner
        },
      ];
      (tasksRepository.find as jest.Mock).mockResolvedValue(tasks);
      const result = await service.getTasks(owner);
      expect(result).toEqual(tasks);
    });
  });

  describe('getCompletedTasks', () => {
    it('should get completed tasks', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const tasks: Partial<Task>[] = [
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
          owner: { id: 1 } as any, // Mocked owner
        },
      ];
      (tasksRepository.find as jest.Mock).mockResolvedValue(tasks);
      const result = await service.getCompletedTasks(owner);
      expect(result).toEqual(tasks);
    });
  });

  describe('getTaskPoints', () => {
    it('should get task points', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const task: Partial<Task> = {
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
        points: 22,
        owner: { id: 1 } as any, // Mocked owner
      };
  
      // Mock the findOne method to return the task
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(task);
  
      const result = await service.getTaskPoints(1, owner);
  
      // Adjust the expected value based on your logic
      expect(result).toEqual(22);
    });
  
    it('should throw an error if task not found', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
  
      // Mock the findOne method to return null (task not found)
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(null);
  
      await expect(service.getTaskPoints(1, owner)).rejects.toThrow('Task not found!');
    });
  });

  describe('updateTask', () => {
    it('should update a task', async () => {
      const taskData = { title: 'Updated Task' };
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const updatedTask: Partial<Task> = {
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
        owner: { id: 1 } as any, // Mocked owner
      };
      (tasksRepository.update as jest.Mock).mockResolvedValue(null);
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(updatedTask);
      const result = await service.updateTask(1, taskData, owner);
      expect(result).toEqual(updatedTask);
    });

    it('should update the points of a task', async () => {
      const taskData = { priority: 2 };
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const updatedTask: Partial<Task> = {
        id: 1,
        title: 'Updated Task',
        energy: 10,
        time: 20,
        priority: 2,
        category: 'uncategorized',
        completed: false,
        touchDate: '',
        dueDate: null,
        parentTaskId: null,
        owner: { id: 1 } as any, // Mocked owner
      };
      (tasksRepository.update as jest.Mock).mockResolvedValue(null);
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(updatedTask);
      const result = await service.updateTask(1, taskData, owner);
      expect(result).toEqual(updatedTask);
      expect(result.points).toEqual(18);
    });

    it('should not allow circular dependencies', async () => {
      const existingTasks: Partial<Task>[] = [
        {
          id: 1,
          title: 'First Task',
          energy: 10,
          time: 20,
          priority: 2,
          category: 'uncategorized',
          completed: false,
          touchDate: '',
          dueDate: null,
          parentTaskId: null,
          owner: { id: 1 } as any, // Mocked owner
        },
        {
          id: 2,
          title: 'Second Task',
          energy: 10,
          time: 20,
          priority: 2,
          category: 'uncategorized',
          completed: false,
          touchDate: '',
          dueDate: null,
          parentTaskId: 1,
          owner: { id: 1 } as any, // Mocked owner
        },
      ]
      const taskData = { parentTaskId: 2 };
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const updatedTask: Partial<Task> = {
        id: 2,
        title: 'Updated Task',
        energy: 10,
        time: 20,
        priority: 2,
        category: 'uncategorized',
        completed: false,
        touchDate: '',
        dueDate: null,
        parentTaskId: 1,
        owner: { id: 1 } as any, // Mocked owner
      };
      (tasksRepository.find as jest.Mock).mockResolvedValue(existingTasks);
      (tasksRepository.update as jest.Mock).mockResolvedValue(null);
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(updatedTask);
      await expect(service.updateTask(2, taskData, owner)).rejects.toThrow('Cannot update task! Circular dependency detected!');
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', async () => {
      const owner: TaskManagerUser = { id: 1 } as TaskManagerUser; // Mocked owner
      const task: Partial<Task> = {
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
        owner: { id: 1 } as any, // Mocked owner
      };
  
      // Mock the findOne method to return the task
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(task);
  
      // Mock the delete method to resolve successfully
      (tasksRepository.delete as jest.Mock).mockResolvedValue(null);
  
      await service.deleteTask(1, owner);
  
      // Verify that the delete method was called with the correct parameters
      expect(tasksRepository.delete).toHaveBeenCalledWith({ id: 1, owner: { id: owner.id } });
    });
  
    it('should throw an error if task not found', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
  
      // Mock the findOne method to return null (task not found)
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(null);
  
      await expect(service.deleteTask(1, owner)).rejects.toThrow('Task not found!');
    });
  });

  describe('touchTask', () => {
    it('should touch a task', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const task: Partial<Task> = {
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
        owner: { id: 1 } as any, // Mocked owner
      };
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(task);
      const touchedTask = { ...task, touchDate: new Date().toISOString().split('T')[0] };
      (tasksRepository.save as jest.Mock).mockResolvedValue(touchedTask);
      const result = await service.touchTask(1, owner);
      expect(result).toEqual(touchedTask);
    });

    it('should throw an error if task not found', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.touchTask(1, owner)).rejects.toThrow('Task not found!');
    });
  });

  describe('completeTask', () => {
    it('should complete a task', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const task: Partial<Task> = {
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
        subtasks: [
          {
            id: 2,
            title: 'Test Task 2',
            energy: 10,
            time: 20,
            priority: 1,
            category: 'uncategorized',
            completed: true,
            touchDate: '',
            dueDate: null,
            parentTaskId: null,
            parentTask: null,
            points: 0,
            subtasks: [],
            owner: { id: 1 } as any, // Mocked owner
          }
        ],
        owner: { id: 1 } as any, // Mocked owner
      };
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(task);
      const completedTask = { ...task, completed: true, touchDate: new Date().toISOString().split('T')[0] };
      (tasksRepository.save as jest.Mock).mockResolvedValue(completedTask);
      const result = await service.completeTask(1, owner);
      expect(result).toEqual(completedTask);
    });

    it('should not complete a task if it has uncomplete subtasks', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      const task: Partial<Task> = {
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
        subtasks: [
          {
            id: 2,
            title: 'Test Task 2',
            energy: 10,
            time: 20,
            priority: 1,
            category: 'uncategorized',
            completed: false,
            touchDate: '',
            dueDate: null,
            parentTaskId: null,
            parentTask: null,
            points: 0,
            subtasks: [],
            owner: { id: 1 } as any, // Mocked owner
          }
        ],
        owner: { id: 1 } as any, // Mocked owner
      };
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(task);
      const completedTask = { ...task, completed: true, touchDate: new Date().toISOString().split('T')[0] };
      (tasksRepository.save as jest.Mock).mockResolvedValue(completedTask);
      await expect(service.completeTask(1, owner)).rejects.toThrow('Cannot complete task! All subtasks must be completed first!');
    });

    it('should throw an error if task not found', async () => {
      const owner = { id: 1 } as TaskManagerUser; // Mocked owner
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.completeTask(1, owner)).rejects.toThrow('Task not found!');
    });
  });
});