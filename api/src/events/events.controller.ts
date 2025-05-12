import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { EventsService } from './events.service';
import { Event } from './event.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateEventDto, UpdateEventDto } from './events.dtos';

@Controller('events')
@UseGuards(AuthGuard('jwt'))
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('get')
  @HttpCode(200)
  getEvents(@Request() req): Promise<Event[]> {
    return this.eventsService.getEvents(req.user);
  }

  @Get('get/:id')
  @HttpCode(200)
  getEventById(
    @Request() req,
    @Param('id') id: number
  ): Promise<Event> {
    return this.eventsService.getEventById(req.user, id);
  }

  @Get('get/category/:category')
  @HttpCode(200)
  getEventsByCategory(@Request() req, @Param('category') category: number): Promise<Event[]> {
    return this.eventsService.getEventsByCategory(req.user, category);
  }

  @Post('create')
  @HttpCode(201)
  createEvent(@Request() req, @Body() eventData: CreateEventDto): Promise<Event> {
    return this.eventsService.createEvent(req.user, eventData);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateEvent(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateEventDto,
  ): Promise<Event> {
    return this.eventsService.updateEvent(req.user, id, updateData);
  }

  @Delete('delete/:id')
  @HttpCode(200)
  deleteEvent(@Request() req, @Param('id') id: number): Promise<Object> {
    return this.eventsService.deleteEvent(req.user, id);
  }
}
