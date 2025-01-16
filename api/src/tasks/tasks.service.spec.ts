import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './task.entity';
import { Repository } from 'typeorm';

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
      const taskData = { title: 'Test Task' };
      const createdTask = { id: 1, ...taskData, energy: 0, time: 0, priority: 0, category: 'uncategorized', completed: false, touchDate: '', dueDate: null, dependency: null };
      (tasksRepository.create as jest.Mock).mockReturnValue(createdTask);
      (tasksRepository.save as jest.Mock).mockResolvedValue(createdTask);
      const result = await service.createTask(taskData);
      expect(result).toEqual(createdTask);
    });
  });

  describe('readTasks', () => {
    it('should read tasks', async () => {
      const tasks = [{ id: 1, title: 'Test Task', energy: 0, time: 0, priority: 0, category: 'uncategorized', completed: false, touchDate: '', dueDate: null, dependency: null }];
      (tasksRepository.find as jest.Mock).mockResolvedValue(tasks);
      const result = await service.readTasks();
      expect(result).toEqual(tasks);
    });
  });

  describe('updateTask', () => {
    it('should update a task', async () => {
      const taskData = { title: 'Updated Task' };
      const updatedTask = { id: 1, ...taskData, energy: 0, time: 0, priority: 0, category: 'uncategorized', completed: false, touchDate: '', dueDate: null, dependency: null };
      (tasksRepository.update as jest.Mock).mockResolvedValue(null);
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(updatedTask);
      const result = await service.updateTask(1, taskData);
      expect(result).toEqual(updatedTask);
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', async () => {
      (tasksRepository.delete as jest.Mock).mockResolvedValue(null);
      await service.deleteTask(1);
      expect(tasksRepository.delete).toHaveBeenCalledWith(1);
    });
  });

  describe('touchTask', () => {
    it('should touch a task', async () => {
      const task = { id: 1, title: 'Test Task', energy: 0, time: 0, priority: 0, category: 'uncategorized', completed: false, touchDate: '', dueDate: null, dependency: null };
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(task);
      const touchedTask = { ...task, touchDate: new Date().toISOString().split('T')[0] };
      (tasksRepository.save as jest.Mock).mockResolvedValue(touchedTask);
      const result = await service.touchTask(1);
      expect(result).toEqual(touchedTask);
    });

    it('should throw an error if task not found', async () => {
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.touchTask(1)).rejects.toThrow('Task Not Found!');
    });
  });

  describe('completeTask', () => {
    it('should complete a task', async () => {
      const task = { id: 1, title: 'Test Task', energy: 0, time: 0, priority: 0, category: 'uncategorized', completed: false, touchDate: '', dueDate: null, dependency: null };
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(task);
      const completedTask = { ...task, completed: true, touchDate: new Date().toISOString().split('T')[0] };
      (tasksRepository.save as jest.Mock).mockResolvedValue(completedTask);
      const result = await service.completeTask(1);
      expect(result).toEqual(completedTask);
    });

    it('should throw an error if task not found', async () => {
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.completeTask(1)).rejects.toThrow('Task Not Found!');
    });
  });

  describe('getCompletedTasks', () => {
    it('should get completed tasks', async () => {
      const tasks = [{ id: 1, title: 'Test Task', energy: 0, time: 0, priority: 0, category: 'uncategorized', completed: true, touchDate: '', dueDate: null, dependency: null }];
      (tasksRepository.find as jest.Mock).mockResolvedValue(tasks);
      const result = await service.getCompletedTasks();
      expect(result).toEqual(tasks);
    });
  });

  describe('getTaskPoints', () => {
    it('should get task points', async () => {
      const task = { id: 1, title: 'Test Task', energy: 0, time: 0, priority: 0, category: 'uncategorized', completed: false, touchDate: '', dueDate: null, dependency: null };
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(task);
      const result = await service.getTaskPoints(1);
      expect(result).toEqual(0);
    });

    it('should throw an error if task not found', async () => {
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.getTaskPoints(1)).rejects.toThrow('Task Not Found!');
    });
  });
});