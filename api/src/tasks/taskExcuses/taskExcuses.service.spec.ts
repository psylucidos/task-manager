import { Test, TestingModule } from '@nestjs/testing';
import { TaskExcusesService } from './taskExcuses.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TaskExcuse } from './taskExcuse.entity';
import { Task } from '../task.entity';
import { TaskManagerUser } from '../../users/user.entity';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';

describe('TaskExcusesService', () => {
  let service: TaskExcusesService;
  let excusesRepo: Repository<TaskExcuse>;
  let tasksRepo: Repository<Task>;
  let usersRepo: Repository<TaskManagerUser>;

  const mockUser: TaskManagerUser = { id: 1, email: 'user@example.com' } as TaskManagerUser;
  const mockTask: Task = { id: 1 } as Task;
  const mockExcuse: TaskExcuse = {
    id: 1,
    content: 'Forgot the deadline',
    date: new Date().toString(),
    owner: mockUser,
    taskId: mockTask.id,
    task: mockTask,
  } as TaskExcuse;

  const createMockRepo = () => ({
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskExcusesService,
        { provide: getRepositoryToken(TaskExcuse), useValue: createMockRepo() },
        { provide: getRepositoryToken(Task), useValue: createMockRepo() },
        { provide: getRepositoryToken(TaskManagerUser), useValue: createMockRepo() },
      ],
    }).compile();

    service = module.get<TaskExcusesService>(TaskExcusesService);
    excusesRepo = module.get(getRepositoryToken(TaskExcuse));
    tasksRepo = module.get(getRepositoryToken(Task));
    usersRepo = module.get(getRepositoryToken(TaskManagerUser));
  });

  describe('findExcuses', () => {
    it('should return excuses for a user', async () => {
      (excusesRepo.find as jest.Mock).mockResolvedValue([mockExcuse]);
      const result = await service.findExcuses(mockUser);
      expect(result).toEqual([mockExcuse]);
      expect(excusesRepo.find).toHaveBeenCalledWith({ where: { owner: { id: mockUser.id } } });
    });
  });

  describe('findExcuseById', () => {
    it('should return the excuse with the given id for the user', async () => {
      (excusesRepo.findOne as jest.Mock).mockResolvedValue(mockExcuse);
      const result = await service.findExcuseById(mockUser, 1);
      expect(result).toEqual(mockExcuse);
      expect(excusesRepo.findOne).toHaveBeenCalledWith({ where: { id: 1, owner: { id: mockUser.id } } });
    });
  });

  describe('createExcuse', () => {
    it('should create and return an excuse', async () => {
      const excuseData = {
        content: 'Forgot again',
        date: new Date().toString(),
        taskId: mockTask.id,
      };

      (usersRepo.findOneBy as jest.Mock).mockResolvedValue(mockUser);
      (tasksRepo.findOneBy as jest.Mock).mockResolvedValue(mockTask);
      (excusesRepo.create as jest.Mock).mockReturnValue(mockExcuse);
      (excusesRepo.save as jest.Mock).mockResolvedValue(mockExcuse);

      const result = await service.createExcuse(mockUser, excuseData);

      expect(result).toEqual(mockExcuse);
      expect(usersRepo.findOneBy).toHaveBeenCalledWith({ id: mockUser.id });
      expect(tasksRepo.findOneBy).toHaveBeenCalledWith({ id: excuseData.taskId });
      expect(excusesRepo.create).toHaveBeenCalledWith({
        content: excuseData.content,
        date: excuseData.date,
        task: mockTask,
        owner: mockUser,
      });
    });

    it('should throw if user is not found', async () => {
      (usersRepo.findOneBy as jest.Mock).mockResolvedValue(null);
      await expect(service.createExcuse(mockUser, { taskId: 1 } as any)).rejects.toThrow(NotFoundException);
    });

    it('should throw if task is not found', async () => {
      (usersRepo.findOneBy as jest.Mock).mockResolvedValue(mockUser);
      (tasksRepo.findOneBy as jest.Mock).mockResolvedValue(null);
      await expect(service.createExcuse(mockUser, { taskId: 1 } as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateExcuse', () => {
    it('should update and return an excuse', async () => {
      const updated = { ...mockExcuse, content: 'Updated excuse' };
      (excusesRepo.findOne as jest.Mock).mockResolvedValue(mockExcuse);
      (excusesRepo.save as jest.Mock).mockResolvedValue(updated);

      const result = await service.updateExcuse(mockUser, 1, 'Updated excuse');
      expect(result.content).toBe('Updated excuse');
    });

    it('should throw if excuse not found', async () => {
      (excusesRepo.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.updateExcuse(mockUser, 99, 'nope')).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteExcuse', () => {
    it('should delete an excuse', async () => {
      (excusesRepo.findOne as jest.Mock).mockResolvedValue(mockExcuse);
      (excusesRepo.delete as jest.Mock).mockResolvedValue({ affected: 1 });

      const result = await service.deleteExcuse(mockUser, 1);
      expect(result).toEqual({ affected: 1 });
    });

    it('should throw if excuse not found', async () => {
      (excusesRepo.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.deleteExcuse(mockUser, 1)).rejects.toThrow(NotFoundException);
    });
  });
});
