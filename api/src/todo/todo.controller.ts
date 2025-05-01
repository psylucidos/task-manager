import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { Task } from '../tasks/task.entity';
import { AuthGuard } from '@nestjs/passport';
import { TodoDto } from './todo.dtos';
import { TodoService } from './todo.service';
import { Event } from 'src/events/event.entity';
import { RecurringTask } from 'src/recurringTasks/recurringTask.entity';

type CombinedTaskTypeArray = Array<Task | Event | RecurringTask>;

@Controller('todo')
@UseGuards(AuthGuard('jwt'))
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Get('')
  @HttpCode(200)
  getTaskToDo(@Request() req): Promise<CombinedTaskTypeArray> {
    return this.todoService.getItemsWithPoints(req.user);
  }

  @Post('filtered')
  @HttpCode(200)
  getTaskToDoFiltered(@Request() req, @Body() requirements: TodoDto): Promise<CombinedTaskTypeArray> {
    return this.todoService.getItemsWithPointsFiltered(req.user, requirements.time, requirements.energy);
  }
}