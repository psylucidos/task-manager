import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { RecurringTasksService } from './recurringTasks.service';
import { RecurringTask } from './recurringTask.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateRecurringTaskDto, UpdateRecurringTaskDto } from './recurringTasks.dtos';

@Controller('recurring')
@UseGuards(AuthGuard('jwt'))
export class RecurringTasksController {
  constructor(private readonly recurringTasksService: RecurringTasksService) {}

  @Get('get')
  @HttpCode(200)
  getRecurringTasks(@Request() req): Promise<RecurringTask[]> {
    return this.recurringTasksService.getRecurringTasks(req.user);
  }

  @Get('get/category/:category')
  @HttpCode(200)
  getTasksRecurringByCategory(@Request() req, @Param('category') category: number): Promise<RecurringTask[]> {
    return this.recurringTasksService.getRecurringTasksByCategory(req.user, category);
  }

  @Get('get/:id')
  @HttpCode(200)
  getRecurringTaskById(
    @Request() req,
    @Param('id') id: number
  ): Promise<RecurringTask> {
    return this.recurringTasksService.getRecurringTaskById(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createRecurringTask(@Request() req, @Body() taskData: CreateRecurringTaskDto): Promise<RecurringTask> {
    return this.recurringTasksService.createRecurringTask(req.user, taskData);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateRecurringTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateRecurringTaskDto,
  ): Promise<RecurringTask> {
    return this.recurringTasksService.updateRecurringTask(req.user, id, updateData);
  }
  
  @Delete('delete/:id')
  @HttpCode(200)
  deleteRecurringTask(@Request() req, @Param('id') id: number): Promise<Object> {
    return this.recurringTasksService.deleteRecurringTask(req.user, id);
  }
}