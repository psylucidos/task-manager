import { Test, TestingModule } from '@nestjs/testing';
import { RecurringTasksService } from './recurringTasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RecurringTask, RecurringTaskCompletion } from './recurringTask.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { Task } from '../tasks/task.entity';
import { Repository } from 'typeorm';
import { NotFoundException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { CompleteRecurringTaskDto } from './recurringTasks.dtos';

describe('RecurringTasksService', () => {
  let service: RecurringTasksService;
  let recurringTaskRepo: Repository<RecurringTask>;
  let recurringCompletionRepo: Repository<RecurringTaskCompletion>;
  let userRepo: Repository<TaskManagerUser>;
  let projectRepo: Repository<Project>;
  let taskRepo: Repository<Task>;

  const mockUser = { id: 1 } as TaskManagerUser;
  const mockTask = { id: 1, projectId: 2 } as Task;
  const mockProject = { id: 2 } as Project;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecurringTasksService,
        { provide: getRepositoryToken(RecurringTask), useValue: {} },
        { provide: getRepositoryToken(RecurringTaskCompletion), useValue: {} },
        { provide: getRepositoryToken(Task), useValue: {} },
        { provide: getRepositoryToken(TaskManagerUser), useValue: {} },
        { provide: getRepositoryToken(Project), useValue: {} },
      ],
    }).compile();

    service = module.get<RecurringTasksService>(RecurringTasksService);
    recurringTaskRepo = module.get(getRepositoryToken(RecurringTask));
    recurringCompletionRepo = module.get(getRepositoryToken(RecurringTaskCompletion));
    userRepo = module.get(getRepositoryToken(TaskManagerUser));
    projectRepo = module.get(getRepositoryToken(Project));
    taskRepo = module.get(getRepositoryToken(Task));

    // Setup empty jest mocks
    (recurringTaskRepo.find as jest.Mock) = jest.fn();
    (recurringTaskRepo.findOne as jest.Mock) = jest.fn();
    (recurringTaskRepo.findOneBy as jest.Mock) = jest.fn();
    (recurringTaskRepo.save as jest.Mock) = jest.fn();
    (recurringTaskRepo.create as jest.Mock) = jest.fn();
    (recurringTaskRepo.delete as jest.Mock) = jest.fn();

    (recurringCompletionRepo.create as jest.Mock) = jest.fn();
    (recurringCompletionRepo.save as jest.Mock) = jest.fn();
    (recurringCompletionRepo.delete as jest.Mock) = jest.fn();

    (userRepo.findOneBy as jest.Mock) = jest.fn();
    (projectRepo.findOneBy as jest.Mock) = jest.fn();
    (taskRepo.findOneBy as jest.Mock) = jest.fn();
  });

  describe('getRecurringTasks', () => {
    it('returns tasks for a user', async () => {
      (recurringTaskRepo.find as jest.Mock).mockResolvedValue([{ id: 1 }]);
      const result = await service.getRecurringTasks(mockUser);
      expect(result).toEqual([{ id: 1 }]);
    });
  });

  describe('getRecurringTaskById', () => {
    it('returns a task if found', async () => {
      (recurringTaskRepo.findOne as jest.Mock).mockResolvedValue({ id: 1 });
      const result = await service.getRecurringTaskById(mockUser, 1);
      expect(result).toEqual({ id: 1 });
    });

    it('throws if task is not found', async () => {
      (recurringTaskRepo.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.getRecurringTaskById(mockUser, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('createRecurringTask', () => {
    it('creates and returns a task', async () => {
      const inputData = { title: 'Task', projectId: 2 };
      (userRepo.findOneBy as jest.Mock).mockResolvedValue(mockUser);
      (projectRepo.findOneBy as jest.Mock).mockResolvedValue(mockProject);
      (recurringTaskRepo.create as jest.Mock).mockReturnValue(inputData);
      (recurringTaskRepo.save as jest.Mock).mockResolvedValue(inputData);

      const result = await service.createRecurringTask(mockUser, inputData);
      expect(result.title).toBe('Task');
    });

    it('throws if user is not found', async () => {
      (userRepo.findOneBy as jest.Mock).mockResolvedValue(null);
      await expect(service.createRecurringTask(mockUser, { title: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateRecurringTask', () => {
    it('updates a task successfully', async () => {
      const task = { id: 1 };
      (recurringTaskRepo.findOne as jest.Mock).mockResolvedValue(task);
      (recurringTaskRepo.save as jest.Mock).mockResolvedValue({ ...task, title: 'Updated' });

      const result = await service.updateRecurringTask(mockUser, 1, { title: 'Updated' });
      expect(result.title).toBe('Updated');
    });

    it('throws if task not found', async () => {
      (recurringTaskRepo.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.updateRecurringTask(mockUser, 1, {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteRecurringTask', () => {
    it('deletes a task', async () => {
      (recurringTaskRepo.findOne as jest.Mock).mockResolvedValue({ id: 1 });
      (recurringTaskRepo.delete as jest.Mock).mockResolvedValue({});
      await expect(service.deleteRecurringTask(mockUser, 1)).resolves.not.toThrow();
    });

    it('throws if task not found', async () => {
      (recurringTaskRepo.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.deleteRecurringTask(mockUser, 1)).rejects.toThrow(NotFoundException);
    });
  });
});
