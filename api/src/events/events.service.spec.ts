import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from './events.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Event } from './event.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Task } from '../tasks/task.entity';
import { Repository } from 'typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

type MockRepository<T = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;

const createMockRepository = <T = any>(): MockRepository<T> => ({
  find: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  delete: jest.fn(),
});

describe('EventsService', () => {
  let service: EventsService;
  let eventsRepository: MockRepository;
  let tasksRepository: MockRepository;
  let usersRepository: MockRepository;
  let categoryRepository: MockRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: getRepositoryToken(Event), useValue: createMockRepository() },
        { provide: getRepositoryToken(Task), useValue: createMockRepository() },
        { provide: getRepositoryToken(TaskManagerUser), useValue: createMockRepository() },
        { provide: getRepositoryToken(Category), useValue: createMockRepository() },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
    eventsRepository = module.get<MockRepository>(getRepositoryToken(Event));
    tasksRepository = module.get<MockRepository>(getRepositoryToken(Task));
    usersRepository = module.get<MockRepository>(getRepositoryToken(TaskManagerUser));
    categoryRepository = module.get<MockRepository>(getRepositoryToken(Category));
  });

  describe('getEvents', () => {
    it('should return all events for a user', async () => {
      const owner = { id: 1 } as TaskManagerUser;
      const events = [{ id: 1 }, { id: 2 }] as Event[];
      eventsRepository.find.mockResolvedValue(events);

      expect(await service.getEvents(owner)).toEqual(events);
      expect(eventsRepository.find).toHaveBeenCalledWith({
        where: { owner: { id: owner.id } },
        order: { startTime: 'ASC' },
        relations: ['category']
      });
    });
  });

  describe('getEventById', () => {
    it('should return the event if found', async () => {
      const owner = { id: 1 } as TaskManagerUser;
      const event = { id: 1 } as Event;
      eventsRepository.findOne.mockResolvedValue(event);

      expect(await service.getEventById(owner, 1)).toEqual(event);
    });

    it('should throw NotFoundException if event not found', async () => {
      eventsRepository.findOne.mockResolvedValue(null);
      await expect(service.getEventById({ id: 1 } as TaskManagerUser, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getEventsByCategory', () => {
    it('should return events if category exists', async () => {
      const owner = { id: 1 } as TaskManagerUser;
      categoryRepository.findOneBy.mockResolvedValue({ id: 1 });
      const events = [{ id: 1 }] as Event[];
      eventsRepository.find.mockResolvedValue(events);

      expect(await service.getEventsByCategory(owner, 1)).toEqual(events);
    });

    it('should throw NotFoundException if category does not exist', async () => {
      categoryRepository.findOneBy.mockResolvedValue(null);
      await expect(service.getEventsByCategory({ id: 1 } as TaskManagerUser, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('createEvent', () => {
    it('should create an event successfully', async () => {
      const owner = { id: 1 } as TaskManagerUser;
      const eventData = { title: 'dog', startTime: new Date().toISOString(), endTime: new Date().toISOString() };
      usersRepository.findOneBy.mockResolvedValue(owner);
      eventsRepository.create.mockReturnValue(eventData);
      eventsRepository.save.mockResolvedValue(eventData);

      expect(await service.createEvent(owner, eventData)).toEqual(eventData);
    });

    it('should throw NotFoundException if user not found', async () => {
      usersRepository.findOneBy.mockResolvedValue(null);
      await expect(service.createEvent({ id: 1 } as TaskManagerUser, {})).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if startTime is after endTime', async () => {
      usersRepository.findOneBy.mockResolvedValue({ id: 1 });
      const startTime = new Date('2025-05-01T10:00:00Z').toISOString();
      const endTime = new Date('2025-05-01T09:00:00Z').toISOString();
      await expect(
        service.createEvent({ id: 1 } as TaskManagerUser, { startTime, endTime }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('updateEvent', () => {
    it('should update an event successfully', async () => {
      const owner = { id: 1 } as TaskManagerUser;
      const event = { id: 1, owner } as Event;
      eventsRepository.findOne.mockResolvedValue(event);
      eventsRepository.save.mockResolvedValue(event);

      const updateData = { title: 'Updated Title' };
      expect(await service.updateEvent(owner, 1, updateData)).toEqual(event);
    });

    it('should throw NotFoundException if event not found', async () => {
      eventsRepository.findOne.mockResolvedValue(null);
      await expect(service.updateEvent({ id: 1 } as TaskManagerUser, 1, {})).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if startTime > endTime', async () => {
      const owner = { id: 1 } as TaskManagerUser;
      const event = { id: 1, owner } as Event;
      eventsRepository.findOne.mockResolvedValue(event);

      await expect(
        service.updateEvent(owner, 1, {
          startTime: new Date('2025-05-02T10:00:00Z').toISOString(),
          endTime: new Date('2025-05-01T10:00:00Z').toISOString(),
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ForbiddenException if only startTime or endTime is provided', async () => {
      const owner = { id: 1 } as TaskManagerUser;
      const event = { id: 1, owner } as Event;
      eventsRepository.findOne.mockResolvedValue(event);

      await expect(
        service.updateEvent(owner, 1, { startTime: new Date().toISOString() }),
      ).rejects.toThrow(ForbiddenException);

      await expect(
        service.updateEvent(owner, 1, { endTime: new Date().toISOString() }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('deleteEvent', () => {
    it('should delete an event successfully', async () => {
      const owner = { id: 1 } as TaskManagerUser;
      const event = { id: 1, owner } as Event;
      eventsRepository.findOne.mockResolvedValue(event);
      eventsRepository.delete.mockResolvedValue({});

      expect(await service.deleteEvent(owner, 1)).toEqual({});
    });

    it('should throw NotFoundException if event not found', async () => {
      eventsRepository.findOne.mockResolvedValue(null);
      await expect(service.deleteEvent({ id: 1 } as TaskManagerUser, 1)).rejects.toThrow(NotFoundException);
    });
  });
});
