import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { EventsService } from './events.service';
import { Event } from './event.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateEventDto, EventWithExcuseData, UpdateEventDto } from './events.dtos';
import { EventsGateway } from './events.gateway';
import { DeleteResult } from 'typeorm';

@Controller('events')
@UseGuards(AuthGuard('jwt'))
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly eventsGateway: EventsGateway
  ) {}

  @Get('get')
  @HttpCode(200)
  getEvents(@Request() req): Promise<EventWithExcuseData[]> {
    return this.eventsService.getEvents(req.user);
  }

  @Get('get/:id')
  @HttpCode(200)
  getEventById(
    @Request() req,
    @Param('id') id: number
  ): Promise<EventWithExcuseData> {
    return this.eventsService.getEventById(req.user, id);
  }

  @Get('get/project/:project')
  @HttpCode(200)
  getEventsByProject(@Request() req, @Param('project') project: number): Promise<EventWithExcuseData[]> {
    return this.eventsService.getEventsByProject(req.user, project);
  }

  @Post('create')
  @HttpCode(201)
  async createEvent(@Request() req, @Body() eventData: CreateEventDto): Promise<EventWithExcuseData> {
    const createdEvent: EventWithExcuseData = await this.eventsService.createEvent(req.user, eventData);
    this.eventsGateway.broadcastEventCreated(req.user, createdEvent);
    return createdEvent;
  }

  @Put('update/:id')
  @HttpCode(200)
  async updateEvent(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateEventDto,
  ): Promise<EventWithExcuseData> {
    const updatedEvent: EventWithExcuseData = await this.eventsService.updateEvent(req.user, id, updateData);
    this.eventsGateway.broadcastEventUpdated(req.user, updatedEvent);
    return updatedEvent;
  }

  @Delete('delete/:id')
  @HttpCode(200)
  async deleteEvent(@Request() req, @Param('id') id: number): Promise<Object> {
    const deleteResult: DeleteResult = await this.eventsService.deleteEvent(req.user, id);

    if (deleteResult.affected) {
      this.eventsGateway.broadcastEventDeleted(req.user, id);
    }
    
    return deleteResult;
  }
}
