import { Test, TestingModule } from '@nestjs/testing';
import { TaskExcusesController } from './taskExcuses.controller';
import { TaskExcusesService } from './taskExcuses.service';
import { CreateExcuseDto, UpdateExcuseDto } from './taskExcuses.dtos';
import { TaskExcuse } from './taskExcuse.entity';

describe('ExcusesController', () => {
  let controller: TaskExcusesController;
  let service: TaskExcusesService;

  const mockUser = { id: 1, email: 'user@example.com' };

  const mockExcuse: TaskExcuse = {
    id: 1,
    content: 'I was sick',
    date: new Date(),
    task: null,
    owner: mockUser,
  } as any;

  const mockExcusesService = {
    findExcuses: jest.fn(),
    findExcuseById: jest.fn(),
    createExcuse: jest.fn(),
    updateExcuse: jest.fn(),
    deleteExcuse: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TaskExcusesController],
      providers: [
        { provide: TaskExcusesService, useValue: mockExcusesService },
      ],
    }).compile();

    controller = module.get<TaskExcusesController>(TaskExcusesController);
    service = module.get<TaskExcusesService>(TaskExcusesService);
  });

  describe('getExcuses', () => {
    it('should return a list of excuses', async () => {
      mockExcusesService.findExcuses.mockResolvedValue([mockExcuse]);

      const result = await controller.getExcuses({ user: mockUser });

      expect(result).toEqual([mockExcuse]);
      expect(service.findExcuses).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('getExcuseById', () => {
    it('should return a specific excuse by id', async () => {
      mockExcusesService.findExcuseById.mockResolvedValue(mockExcuse);

      const result = await controller.getExcuseById({ user: mockUser }, 1);

      expect(result).toEqual(mockExcuse);
      expect(service.findExcuseById).toHaveBeenCalledWith(mockUser, 1);
    });
  });

  describe('createExcuse', () => {
    it('should create and return a new excuse', async () => {
      const dto: CreateExcuseDto = {
        content: 'Missed deadline',
        date: new Date().toString(),
        taskId: 5,
      };

      mockExcusesService.createExcuse.mockResolvedValue(mockExcuse);

      const result = await controller.createExcuse({ user: mockUser }, dto);

      expect(result).toEqual(mockExcuse);
      expect(service.createExcuse).toHaveBeenCalledWith(mockUser, dto);
    });
  });

  describe('updateExcuse', () => {
    it('should update and return an excuse', async () => {
      const dto: UpdateExcuseDto = { content: 'Updated excuse' };

      const updatedExcuse = { ...mockExcuse, content: dto.content };
      mockExcusesService.updateExcuse.mockResolvedValue(updatedExcuse);

      const result = await controller.updateExcuse({ user: mockUser }, 1, dto);

      expect(result).toEqual(updatedExcuse);
      expect(service.updateExcuse).toHaveBeenCalledWith(mockUser, 1, dto.content);
    });
  });

  describe('deleteExcuseById', () => {
    it('should delete an excuse and return result', async () => {
      const response = { affected: 1 };
      mockExcusesService.deleteExcuse.mockResolvedValue(response);

      const result = await controller.deleteExcuseById({ user: mockUser }, 1);

      expect(result).toEqual(response);
      expect(service.deleteExcuse).toHaveBeenCalledWith(mockUser, 1);
    });
  });
});
