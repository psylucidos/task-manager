import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode, NotFoundException } from '@nestjs/common';
import { TaskExcusesService } from './taskExcuses.service';
import { TaskExcuse } from './taskExcuse.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateExcuseDto, UpdateExcuseDto } from './taskExcuses.dtos';

@Controller('tasks/excuses')
@UseGuards(AuthGuard('jwt'))
export class TaskExcusesController {
  constructor(private readonly excusesService: TaskExcusesService) {}

  @Get('get')
  @HttpCode(200)
  getExcuses(@Request() req): Promise<TaskExcuse[]> {
    return this.excusesService.findExcuses(req.user);
  }
  
  @Get('get/:id')
  @HttpCode(200)
  getExcuseById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<TaskExcuse> {
    return this.excusesService.findExcuseById(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createExcuse(@Request() req, @Body() excuseData: CreateExcuseDto): Promise<TaskExcuse> {
    return this.excusesService.createExcuse(req.user, excuseData);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateExcuse(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateExcuseDto,
  ): Promise<TaskExcuse> {
    const { content } = updateData;
    return this.excusesService.updateExcuse(req.user, id, content);
  }

  @Delete('remove/task/:id')
  @HttpCode(200)
  deleteExcuseByTaskId(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.excusesService.deleteExcuseByTaskId(req.user, id);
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