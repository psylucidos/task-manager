import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, Repository, SelectQueryBuilder } from 'typeorm';
import { Event } from './event.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { Task } from '../tasks/task.entity';
import { EventWithExcuseData } from './events.dtos';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
dayjs.extend(utc);
dayjs.extend(timezone);

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Project)
    private projectRepository: Repository<Project>
  ) {}

  private createEventsWithExcuseDataQuery(): SelectQueryBuilder<Event> {
    return this.eventsRepository
      .createQueryBuilder('event')
      .addSelect(`
        EXISTS (
          SELECT 1
          FROM event_excuse te
          WHERE te."eventId" = event.id
            AND te."date" <= NOW()
            AND (te."date" + te."duration"::interval) > NOW()
        )
      `, 'event_excused')
      .addSelect(`
        (
          SELECT (te."date" + te."duration"::interval)
          FROM event_excuse te
          WHERE te."eventId" = event.id
            AND te."date" <= NOW()
            AND (te."date" + te."duration"::interval) > NOW()
          ORDER BY te."date" DESC
          LIMIT 1
        )
      `, 'event_excuse_expires_at');
  }

  async getEvents(owner: TaskManagerUser): Promise<EventWithExcuseData[]> {
    const events = await this.createEventsWithExcuseDataQuery()
      .where('event.ownerId = :ownerId', { ownerId: owner.id })
      .getRawAndEntities();

    const enriched: EventWithExcuseData[] = events.entities.map((event) => {
      const raw = events.raw.find(r => r.event_id === event.id);

      return {
        ...event,
        excused: raw?.event_excused ?? false,
        excuseExpiresAt: raw?.event_excuse_expires_at ?? null,
      }
    });

    return enriched;
  }

  async getEventById(owner: TaskManagerUser, eventId: number): Promise<EventWithExcuseData> {
    const events = await this.createEventsWithExcuseDataQuery()
      .andWhere('event.ownerId = :ownerId', { ownerId: owner.id })
      .andWhere('event.id = :id', { id: eventId })
      .getRawAndEntities();

    const enriched: EventWithExcuseData[] = events.entities.map((event) => {
      const raw = events.raw.find(r => r.event_id === event.id);

      return {
        ...event,
        excused: raw?.event_excused ?? false,
        excuseExpiresAt: raw?.event_excuse_expires_at ?? null,
      }
    });

    if (enriched[0]) {
      return enriched[0];
    } else {
      throw new NotFoundException('Cannot find event!');
    }
  }

  async getEventsByProject(owner: TaskManagerUser, projectId: number): Promise<EventWithExcuseData[]> {
    const project: Project = await this.projectRepository.findOneBy({ id: projectId });

    if (project) {
      const events = await this.createEventsWithExcuseDataQuery()
        .where('event.projectId = :projectId', { projectId })
        .andWhere('event.ownerId = :ownerId', { ownerId: owner.id })
        .getRawAndEntities();

      const enriched: EventWithExcuseData[] = events.entities.map((event) => {
        const raw = events.raw.find(r => r.event_id === event.id);

        return {
          ...event,
          excused: raw?.event_excused ?? false,
          excuseExpiresAt: raw?.event_excuse_expires_at ?? null,
        }
      });

      return enriched;
    } else {
      throw new NotFoundException('Cannot find events! Project does not exist!');
    }
  }

  async createEvent(owner: TaskManagerUser, eventData: Partial<Event>): Promise<EventWithExcuseData> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      let parentTaskProjectId = null;

      if (eventData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: eventData.parentTaskId });

        if (parentTask) {
          eventData.parentTask = parentTask;
          delete eventData.parentTaskId;

          parentTaskProjectId = parentTask.projectId;
        } else {
          throw new NotFoundException('Cannot create event! Parent task does not exist!');
        }
      }

      if (eventData.projectId) {
        if (parentTaskProjectId && parentTaskProjectId !== eventData.projectId) {
          throw new ForbiddenException('Cannot create event! Event project does not match parent!');
        }

        const project: Project = await this.projectRepository.findOneBy({ id: eventData.projectId });

        if (project) {
          eventData.project = project;
          delete eventData.projectId;
        } else {
          throw new NotFoundException('Cannot create event! Project does not exist!');
        }
      }
      
      if (new Date(eventData.startTime) > new Date(eventData.endTime)) {
        throw new ForbiddenException('Cannot create event! Start time cannot be after end time!');
      }
      
      eventData.createdDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
      const eventToBeSaved: Event = this.eventsRepository.create({ ...eventData, owner: user });
      const savedEvent = await this.eventsRepository.save(eventToBeSaved);
      delete savedEvent.owner;

      return {
        ...savedEvent,
        excused: false,
        excuseExpiresAt: null,
      } as EventWithExcuseData;
    } else {
      throw new NotFoundException('Cannot create event! User does not exist!');
    }
  }

  async updateEvent(owner: TaskManagerUser, id: number, updateData: Partial<Event>): Promise<EventWithExcuseData> {
    const eventToBeUpdated: Event = await this.eventsRepository.findOne({ where: { id, owner: { id: owner.id } } });

    let parentTaskProjectId = null;
    if (eventToBeUpdated) {
      // update parent
      if (updateData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: updateData.parentTaskId });

        if (parentTask) {
          updateData.parentTask = parentTask;
          delete updateData.parentTaskId;

          parentTaskProjectId = parentTask.projectId;
        } else {
          throw new NotFoundException('Cannot update event! Parent task does not exist!');
        }
      }
      
      // update project
      if (updateData.projectId) {
        if (parentTaskProjectId && parentTaskProjectId !== updateData.projectId) {
          throw new ForbiddenException('Cannot update event! Task project does not match parent!');
        }

        const project: Project = await this.projectRepository.findOneBy({ id: updateData.projectId });

        if (project) {
          updateData.project = project;
          delete updateData.projectId;
        } else {
          throw new NotFoundException('Cannot update event! Project does not exist!');
        }
      }

      if (updateData.startTime && updateData.endTime) {
        if (new Date(updateData.startTime) > new Date(updateData.endTime)) {
          throw new ForbiddenException('Cannot update event! Start time cannot be after end time!');
        }
      } else if (updateData.startTime || updateData.endTime) {
        throw new ForbiddenException('Cannot update event! Both start and end time must be supplied!');
      }

      if (updateData.completed !== eventToBeUpdated.completed) {
        if (updateData.completed === true) {
          updateData.completedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
        } else {
          updateData.completedDate = null;
        }
      }

      updateData.updatedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
      Object.assign(eventToBeUpdated, updateData); // update the existing event object locally
      
      await this.eventsRepository.save(eventToBeUpdated);
      
      const fetchedEvent: EventWithExcuseData = await this.getEventById(owner, eventToBeUpdated.id);
      return fetchedEvent;
    } else {
      throw new NotFoundException('Event not found!');
    }
  }

  async deleteEvent(owner: TaskManagerUser, id: number): Promise<DeleteResult> {
    const event: Event = await this.eventsRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (event) {
      const result = await this.eventsRepository.delete({ id, owner: { id: owner.id } });

      return result;
    } else {
      throw new NotFoundException('Event not found!');
    }
  }
}
