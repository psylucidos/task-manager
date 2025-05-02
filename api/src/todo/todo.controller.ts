import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { Task } from '../tasks/task.entity';
import { AuthGuard } from '@nestjs/passport';
import { TodoFilteredDto } from './todo.dtos';
import { TodoService } from './todo.service';
import { Event } from 'src/events/event.entity';
import { RecurringTask } from 'src/recurringTasks/recurringTask.entity';

type CombinedTaskTypeArray = Array<Task | Event | RecurringTask>;

@Controller('todo')
@UseGuards(AuthGuard('jwt'))
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Post('')
  @HttpCode(200)
  getTaskToDoFiltered(@Request() req, @Body() body: TodoFilteredDto): Promise<CombinedTaskTypeArray> {
    return this.todoService.getItemsWithPointsFiltered(req.user, body.time, body.energy);
  }
}