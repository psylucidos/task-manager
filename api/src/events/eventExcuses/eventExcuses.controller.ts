import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode, NotFoundException } from '@nestjs/common';
import { EventExcusesService } from './eventExcuses.service';
import { EventExcuse } from './eventExcuse.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateExcuseDto, UpdateExcuseDto } from './eventExcuses.dtos';

@Controller('events/excuses')
@UseGuards(AuthGuard('jwt'))
export class EventExcusesController {
  constructor(private readonly excusesService: EventExcusesService) {}

  @Get('get')
  @HttpCode(200)
  getExcuses(@Request() req): Promise<EventExcuse[]> {
    return this.excusesService.findExcuses(req.user);
  }

  @Get('get/:id')
  @HttpCode(200)
  getExcuseById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<EventExcuse> {
    return this.excusesService.findExcuseById(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createExcuse(@Request() req, @Body() excuseData: CreateExcuseDto): Promise<EventExcuse> {
    return this.excusesService.createExcuse(req.user, excuseData);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateExcuse(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateExcuseDto,
  ): Promise<EventExcuse> {
    const { content } = updateData;
    return this.excusesService.updateExcuse(req.user, id, content);
  }

  @Delete('remove/event/:id')
  @HttpCode(200)
  deleteExcuseByEventId(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.excusesService.deleteExcuseByEventId(req.user, id);
  }

  @Delete('delete/:id')
  @HttpCode(200)
  deleteExcuseById(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.excusesService.deleteExcuse(req.user, id);
  }
}