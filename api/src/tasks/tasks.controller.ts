import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from './task.entity';
import { AuthGuard } from '@nestjs/passport';

@Controller('tasks')
@UseGuards(AuthGuard('jwt'))
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  /*
   * IMPORTANT: when creating a task include 'parentTaskId' field NOT 'parentTask'
   */
  @Post('create')
  createTask(@Request() req, @Body() taskData: Partial<Task>): Promise<Task> {
    return this.tasksService.createTask(taskData, req.user);
  }

  @Get('read')
  readTasks(@Request() req): Promise<Task[]> {
    return this.tasksService.getUncompletedTasks(req.user);
  }

  @Get('read/:id')
  readTaskByID(
    @Request() req, 
    @Param('id') id: number
  ): Promise<Task[]> {
    return this.tasksService.getTaskById(req.user, id);
  }

  @Get('todo')
  findTaskToDo(@Request() req): Promise<Task> {
    return this.tasksService.getTaskWithMostPoints(req.user);
  }

  @Get('completed')
  getCompletedTasks(@Request() req): Promise<Task[]> {
    return this.tasksService.getCompletedTasks(req.user);
  }

  @Get('points/:id')
  getTaskPoints(@Request() req, @Param('id') id: number): Promise<number> {
    return this.tasksService.getTaskPoints(id, req.user);
  }

  @Put('update/:id')
  updateTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: Partial<Task>,
  ): Promise<Task> {
    return this.tasksService.updateTask(id, updateData, req.user);
  }

  @Delete('delete/:id')
  deleteTask(@Request() req, @Param('id') id: number): Promise<void> {
    return this.tasksService.deleteTask(id, req.user);
  }

  @Put('touch/:id')
  touchTask(@Request() req, @Param('id') id: number): Promise<Task> {
    return this.tasksService.touchTask(id, req.user);
  }

  @Put('complete/:id')
  completeTask(@Request() req, @Param('id') id: number): Promise<Task> {
    return this.tasksService.completeTask(id, req.user);
  }
}