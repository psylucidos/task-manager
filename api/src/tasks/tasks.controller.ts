import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from './task.entity';
import { AuthGuard } from '@nestjs/passport';

@Controller('tasks')
// @UseGuards(AuthGuard('jwt'))
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post('create')
  createTask(@Body() taskData: Partial<Task>): Promise<Task> {
    return this.tasksService.createTask(taskData);
  }

  @Get('read')
  readTasks(@Body('categoryFilter') categoryFilter?: string): Promise<Task[]> {
    return this.tasksService.readTasks(categoryFilter);
  }

  @Put('update/:id')
  updateTask(
    @Param('id') id: number,
    @Body() updateData: Partial<Task>,
  ): Promise<Task> {
    return this.tasksService.updateTask(id, updateData);
  }

  @Delete('delete/:id')
  deleteTask(@Param('id') id: number): Promise<void> {
    return this.tasksService.deleteTask(id);
  }

  @Put('touch/:id')
  touchTask(@Param('id') id: number): Promise<Task> {
    return this.tasksService.touchTask(id);
  }

  @Put('complete/:id')
  completeTask(@Param('id') id: number): Promise<Task> {
    return this.tasksService.completeTask(id);
  }

  @Get('completed')
  getCompletedTasks(): Promise<Task[]> {
    return this.tasksService.getCompletedTasks();
  }

  @Get('points/:id')
  getTaskPoints(@Param('id') id: number): Promise<number> {
    return this.tasksService.getTaskPoints(id);
  }
}