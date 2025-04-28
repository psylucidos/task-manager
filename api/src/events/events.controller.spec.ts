import { Test, TestingModule } from '@nestjs/testing';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { Event } from './event.entity';
import { CreateEventDto, UpdateEventDto } from './events.dtos';

describe('EventsController', () => {
  let controller: EventsController;
  let service: EventsService;

  const mockEventsService = {
    getEvents: jest.fn(),
    getEventById: jest.fn(),
    getEventsByCategory: jest.fn(),
    createEvent: jest.fn(),
    updateEvent: jest.fn(),
    deleteEvent: jest.fn(),
  };

  const mockRequest = {
    user: { id: 1 },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [
        { provide: EventsService, useValue: mockEventsService },
      ],
    }).compile();

    controller = module.get<EventsController>(EventsController);
    service = module.get<EventsService>(EventsService);

    jest.clearAllMocks();
  });

  describe('getEvents', () => {
    it('should return a list of events', async () => {
      const events = [{ id: 1 }, { id: 2 }] as Event[];
      mockEventsService.getEvents.mockResolvedValue(events);

      expect(await controller.getEvents(mockRequest)).toEqual(events);
      expect(mockEventsService.getEvents).toHaveBeenCalledWith(mockRequest.user);
    });
  });

  describe('getEventById', () => {
    it('should return a single event by ID', async () => {
      const event = { id: 1 } as Event;
      mockEventsService.getEventById.mockResolvedValue(event);

      expect(await controller.getEventById(mockRequest, 1)).toEqual(event);
      expect(mockEventsService.getEventById).toHaveBeenCalledWith(mockRequest.user, 1);
    });
  });

  describe('getEventsByCategory', () => {
    it('should return events by category', async () => {
      const events = [{ id: 1 }] as Event[];
      mockEventsService.getEventsByCategory.mockResolvedValue(events);

      expect(await controller.getEventsByCategory(mockRequest, 1)).toEqual(events);
      expect(mockEventsService.getEventsByCategory).toHaveBeenCalledWith(mockRequest.user, 1);
    });
  });

  describe('createEvent', () => {
    it('should create and return a new event', async () => {
      const createDto = { title: 'New Event' } as CreateEventDto;
      const createdEvent = { id: 1, title: 'New Event' } as Event;
      mockEventsService.createEvent.mockResolvedValue(createdEvent);

      expect(await controller.createEvent(mockRequest, createDto)).toEqual(createdEvent);
      expect(mockEventsService.createEvent).toHaveBeenCalledWith(mockRequest.user, createDto);
    });
  });

  describe('updateEvent', () => {
    it('should update and return an event', async () => {
      const updateDto = { title: 'Updated Event' } as UpdateEventDto;
      const updatedEvent = { id: 1, title: 'Updated Event' } as Event;
      mockEventsService.updateEvent.mockResolvedValue(updatedEvent);

      expect(await controller.updateEvent(mockRequest, 1, updateDto)).toEqual(updatedEvent);
      expect(mockEventsService.updateEvent).toHaveBeenCalledWith(mockRequest.user, 1, updateDto);
    });
  });

  describe('deleteEvent', () => {
    it('should delete an event and return the result', async () => {
      const result = { affected: 1 };
      mockEventsService.deleteEvent.mockResolvedValue(result);

      expect(await controller.deleteEvent(mockRequest, 1)).toEqual(result);
      expect(mockEventsService.deleteEvent).toHaveBeenCalledWith(mockRequest.user, 1);
    });
  });
});
