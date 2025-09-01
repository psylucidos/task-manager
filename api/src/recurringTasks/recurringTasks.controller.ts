import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { RecurringTasksService } from './recurringTasks.service';
import { RecurringTask } from './recurringTask.entity';
import { AuthGuard } from '@nestjs/passport';
import { CompleteRecurringTaskDto, CreateRecurringTaskDto, RecurringTaskWithExcuseData, UpdateRecurringTaskDto } from './recurringTasks.dtos';

@Controller('recurring')
@UseGuards(AuthGuard('jwt'))
export class RecurringTasksController {
  constructor(private readonly recurringTasksService: RecurringTasksService) {}

  @Get('get')
  @HttpCode(200)
  getRecurringTasks(@Request() req): Promise<RecurringTaskWithExcuseData[]> {
    return this.recurringTasksService.getRecurringTasks(req.user);
  }

  @Get('get/project/:project')
  @HttpCode(200)
  getTasksRecurringByProject(@Request() req, @Param('project') project: number): Promise<RecurringTaskWithExcuseData[]> {
    return this.recurringTasksService.getRecurringTasksByProject(req.user, project);
  }

  @Get('get/:id')
  @HttpCode(200)
  getRecurringTaskById(
    @Request() req,
    @Param('id') id: number
  ): Promise<RecurringTaskWithExcuseData> {
    return this.recurringTasksService.getRecurringTaskById(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createRecurringTask(@Request() req, @Body() taskData: CreateRecurringTaskDto): Promise<RecurringTaskWithExcuseData> {
    return this.recurringTasksService.createRecurringTask(req.user, taskData);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateRecurringTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateRecurringTaskDto,
  ): Promise<RecurringTaskWithExcuseData> {
    return this.recurringTasksService.updateRecurringTask(req.user, id, updateData);
  }

  @Put('complete/:id')
  @HttpCode(200)
  completeRecurringTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: CompleteRecurringTaskDto,
  ): Promise<RecurringTaskWithExcuseData> {
    return this.recurringTasksService.completeRecurringTask(req.user, id, updateData);
  }

  @Put('permcomplete/:id')
  @HttpCode(200)
  permanentlyCompleteRecurringTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: CompleteRecurringTaskDto,
  ): Promise<RecurringTaskWithExcuseData> {
    return this.recurringTasksService.permanentlyCompleteRecurringTask(req.user, Number(id), updateData);
  }

  @Put('uncomplete/:id')
  @HttpCode(200)
  uncompleteRecurringTask(
    @Request() req,
    @Param('id') id: number,
  ): Promise<RecurringTaskWithExcuseData> {
    return this.recurringTasksService.uncompleteRecurringTask(req.user, id);
  }

  @Put('permuncomplete/:id')
  @HttpCode(200)
  permanentlyUncompleteRecurringTask(
    @Request() req,
    @Param('id') id: number,
  ): Promise<RecurringTaskWithExcuseData> {
    return this.recurringTasksService.permanentlyUncompleteRecurringTask(req.user, id);
  }
  
  @Delete('delete/:id')
  @HttpCode(200)
  deleteRecurringTask(@Request() req, @Param('id') id: number): Promise<Object> {
    return this.recurringTasksService.deleteRecurringTask(req.user, id);
  }
}