import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { NormalizedTasksService } from './tasks.service';
import { Task } from './task.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateTaskDto, RequirmentsDto, UpdateTaskDto, NormalizedTask } from './tasks.dtos';

@Controller('tasks/normalized')
@UseGuards(AuthGuard('jwt'))
export class NormalizedTasksController {
  constructor(private readonly normalizedTasksService: NormalizedTasksService) {}

  @Get('get')
  @HttpCode(200)
  getTasks(@Request() req): Promise<NormalizedTask[]> {
    return this.normalizedTasksService.getTasksNormalized(req.user);
  }

  @Get('get/category/:category')
  @HttpCode(200)
  getTasksByCategory(@Request() req, @Param('category') category: number): Promise<NormalizedTask[]> {
    return this.normalizedTasksService.getTasksNormalizedByCategory(req.user, category);
  }

  @Get('get/:id')
  @HttpCode(200)
  getTaskById(
    @Request() req,
    @Param('id') id: number
  ): Promise<NormalizedTask> {
    return this.normalizedTasksService.getTaskByIdNormalized(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createTask(@Request() req, @Body() taskData: CreateTaskDto): Promise<NormalizedTask> {
    return this.normalizedTasksService.createTaskNormalized(req.user, taskData);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateTaskDto,
  ): Promise<NormalizedTask> {
    return this.normalizedTasksService.updateTaskNormalized(req.user, id, updateData);
  }

  @Delete('delete/:id')
  @HttpCode(200)
  deleteTask(@Request() req, @Param('id') id: number): Promise<Object> {
    return this.normalizedTasksService.deleteTask(req.user, id);
  }
}