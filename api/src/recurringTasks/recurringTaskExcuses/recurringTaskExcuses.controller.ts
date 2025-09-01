import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode, NotFoundException } from '@nestjs/common';
import { RecurringTaskExcusesService } from './recurringTaskExcuses.service';
import { RecurringTaskExcuse } from './recurringTaskExcuse.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateExcuseDto, UpdateExcuseDto } from './recurringTaskExcuses.dtos';

@Controller('recurring/excuses')
@UseGuards(AuthGuard('jwt'))
export class RecurringTaskExcusesController {
  constructor(private readonly excusesService: RecurringTaskExcusesService) {}

  @Get('get')
  @HttpCode(200)
  getExcuses(@Request() req): Promise<RecurringTaskExcuse[]> {
    return this.excusesService.findExcuses(req.user);
  }

  @Get('get/:id')
  @HttpCode(200)
  getExcuseById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<RecurringTaskExcuse> {
    return this.excusesService.findExcuseById(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createExcuse(@Request() req, @Body() excuseData: CreateExcuseDto): Promise<RecurringTaskExcuse> {
    return this.excusesService.createExcuse(req.user, excuseData);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateExcuse(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateExcuseDto,
  ): Promise<RecurringTaskExcuse> {
    const { content } = updateData;
    return this.excusesService.updateExcuse(req.user, id, content);
  }

  @Delete('remove/recurring/:id')
  @HttpCode(200)
  deleteExcuseByRecurringTaskId(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.excusesService.deleteExcuseByRecurringTaskId(req.user, id);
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