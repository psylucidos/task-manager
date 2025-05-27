import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { Task } from '../tasks/task.entity';
import { AuthGuard } from '@nestjs/passport';
import { TodoDto } from './todo.dtos';
import { TodoService } from './todo.service';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';

interface TodoResponse {
  type: string;
  item: Task | Event | RecurringTask | null;
};

@Controller('todo')
@UseGuards(AuthGuard('jwt'))
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Post('')
  @HttpCode(200)
  getTaskTodoFiltered(@Request() req, @Body() body: TodoDto): Promise<TodoResponse> {
    return this.todoService.findItemToDo(
      req.user,
      body.time,
      body.energy,
      body.excludedEventIds,
      body.excludedTaskIds,
      body.excludedRecurringTaskIds,
      body.excludedProjectIds,
    );
  }
}