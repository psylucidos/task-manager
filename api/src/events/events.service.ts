import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './event.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Task } from '../tasks/task.entity';
import { EventsGateway } from './events.gateway';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    private readonly eventsGateway: EventsGateway
  ) {}

  async getEvents(owner: TaskManagerUser): Promise<Event[]> {
    return this.eventsRepository.find({
      where: {
        owner: { id: owner.id }
      },
      relations: ['category'],
      order: {
        startTime: 'ASC'
      }
    });
  }

  async getEventById(owner: TaskManagerUser, eventId: number): Promise<Event> {
    const event: Event = await this.eventsRepository.findOne({
      where: { owner: { id: owner.id }, id: eventId },
      relations: ['category'],
    });

    if (event) {
      return event;
    } else {
      throw new NotFoundException('Cannot find event!');
    }
  }

  async getEventsByCategory(owner: TaskManagerUser, categoryId: number): Promise<Event[]> {
    const category: Category = await this.categoryRepository.findOneBy({ id: categoryId });

    if (category) {
      const events: Event[] = await this.eventsRepository.find({
        where: { owner: { id: owner.id }, categoryId: categoryId },
        relations: ['category'],
      });
    
      return events;
    } else {
      throw new NotFoundException('Cannot find events! Category does not exist!');
    }
  }

  async createEvent(owner: TaskManagerUser, eventData: Partial<Event>): Promise<Event> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      let parentTaskCategoryId = null;

      if (eventData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: eventData.parentTaskId });

        if (parentTask) {
          eventData.parentTask = parentTask;
          delete eventData.parentTaskId;

          parentTaskCategoryId = parentTask.categoryId;
        } else {
          throw new NotFoundException('Cannot create event! Parent task does not exist!');
        }
      }

      if (eventData.categoryId) {
        if (parentTaskCategoryId && parentTaskCategoryId !== eventData.categoryId) {
          throw new ForbiddenException('Cannot create event! Event category does not match parent!');
        }

        const category: Category = await this.categoryRepository.findOneBy({ id: eventData.categoryId });

        if (category) {
          eventData.category = category;
          delete eventData.categoryId;
        } else {
          throw new NotFoundException('Cannot create event! Category does not exist!');
        }
      }
      
      if (new Date(eventData.startTime) > new Date(eventData.endTime)) {
        throw new ForbiddenException('Cannot create event! Start time cannot be after end time!');
      }

      const eventToBeSaved: Event = this.eventsRepository.create({ ...eventData, owner: user });
      const savedEvent = await this.eventsRepository.save(eventToBeSaved);
      delete savedEvent.owner;
      this.eventsGateway.broadcastEventCreated(owner, savedEvent);
      return savedEvent;
    } else {
      throw new NotFoundException('Cannot create event! User does not exist!');
    }
  }

  async updateEvent(owner: TaskManagerUser, id: number, updateData: Partial<Event>): Promise<Event> {
    const eventToBeUpdated: Event = await this.eventsRepository.findOne({ where: { id, owner: { id: owner.id } } });

    let parentTaskCategoryId = null;
    if (eventToBeUpdated) {
      // update parent
      if (updateData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: updateData.parentTaskId });

        if (parentTask) {
          updateData.parentTask = parentTask;
          delete updateData.parentTaskId;

          parentTaskCategoryId = parentTask.categoryId;
        } else {
          throw new NotFoundException('Cannot update event! Parent task does not exist!');
        }
      }
      
      // update category
      if (updateData.categoryId) {
        if (parentTaskCategoryId && parentTaskCategoryId !== updateData.categoryId) {
          throw new ForbiddenException('Cannot update event! Task category does not match parent!');
        }

        const category: Category = await this.categoryRepository.findOneBy({ id: updateData.categoryId });

        if (category) {
          updateData.category = category;
          delete updateData.categoryId;
        } else {
          throw new NotFoundException('Cannot update event! Category does not exist!');
        }
      }

      if (updateData.startTime && updateData.endTime) {
        if (new Date(updateData.startTime) > new Date(updateData.endTime)) {
          throw new ForbiddenException('Cannot update event! Start time cannot be after end time!');
        }
      } else if (updateData.startTime || updateData.endTime) {
        throw new ForbiddenException('Cannot update event! Both start and end time must be supplied!');
      }

      Object.assign(eventToBeUpdated, updateData); // update the existing event object locally
      
      const updatedEvent: Event = await this.eventsRepository.save(eventToBeUpdated);
      this.eventsGateway.broadcastEventUpdated(owner, updatedEvent);
      return updatedEvent;
    } else {
      throw new NotFoundException('Event not found!');
    }
  }

  async deleteEvent(owner: TaskManagerUser, id: number): Promise<Object> {
    const event: Event = await this.eventsRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (event) {
      const result = await this.eventsRepository.delete({ id, owner: { id: owner.id } });
      if (result.affected) {
      this.eventsGateway.broadcastEventDeleted(owner, id);
      }
      return result;
    } else {
      throw new NotFoundException('Event not found!');
    }
  }
}
