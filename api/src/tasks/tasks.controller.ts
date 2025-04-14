import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request } from '@nestjs/common';
import { TasksService, NormalizedTasksService } from './tasks.service';
import { Task } from './task.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateTaskDto, RequirmentsDto, UpdateTaskDto, NormalizedTask } from './tasks.dtos';

@Controller('tasks')
@UseGuards(AuthGuard('jwt'))
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post('create')
  createTask(@Request() req, @Body() taskData: CreateTaskDto): Promise<Task> {
    return this.tasksService.createTask(taskData, req.user);
  }

  @Get('get')
  getTasks(@Request() req): Promise<Task[]> {
    return this.tasksService.getTasks(req.user);
  }

  @Get('tree')
  getTaskTrees(@Request() req): Promise<Task[]> {
    return this.tasksService.getTaskTrees(req.user);
  }

  @Get('get/:id')
  getTaskById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<Task> {
    return this.tasksService.getTaskById(req.user, id);
  }

  @Get('todo')
  findTaskToDo(@Request() req): Promise<Task> {
    return this.tasksService.getTaskWithMostPoints(req.user);
  }

  @Post('todo/filtered')
  findTaskToDoFiltered(@Request() req, @Body() requirements: RequirmentsDto): Promise<Task> {
    return this.tasksService.getTaskWithMostPointsFiltered(req.user, requirements.time, requirements.energy);
  }

  @Put('update/:id')
  updateTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateTaskDto,
  ): Promise<Task> {
    return this.tasksService.updateTask(id, updateData, req.user);
  }

  @Delete('delete/:id')
  deleteTask(@Request() req, @Param('id') id: number): Promise<Object> {
    return this.tasksService.deleteTask(id, req.user);
  }

  @Put('touch/:id')
  touchTask(@Request() req, @Param('id') id: number): Promise<Task> {
    return this.tasksService.touchTask(id, req.user);
  }
}

@Controller('tasks/normalized')
@UseGuards(AuthGuard('jwt'))
export class NormalizedTasksController {
  constructor(private readonly normalizedTasksService: NormalizedTasksService) {}

  @Post('create')
  createTask(@Request() req, @Body() taskData: CreateTaskDto): Promise<NormalizedTask> {
    return this.normalizedTasksService.createTaskNormalized(taskData, req.user);
  }

  @Get('get')
  getTasks(@Request() req): Promise<NormalizedTask[]> {
    return this.normalizedTasksService.getTasksNormalized(req.user);
  }

  @Get('get/category/:category')
  getTasksByCategory(@Request() req, @Param('category') category: string): Promise<NormalizedTask[]> {
    return this.normalizedTasksService.getTasksNormalizedByCategory(req.user, category);
  }

  @Get('get/:id')
  getTaskById(
    @Request() req,
    @Param('id') id: number
  ): Promise<NormalizedTask> {
    return this.normalizedTasksService.getTaskByIdNormalized(req.user, id);
  }

  @Put('update/:id')
  updateTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateTaskDto,
  ): Promise<NormalizedTask> {
    return this.normalizedTasksService.updateTaskNormalized(id, updateData, req.user);
  }
}