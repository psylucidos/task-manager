import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { RecurringTasksService } from './recurringTasks.service';
import { RecurringTask } from './recurringTask.entity';
import { AuthGuard } from '@nestjs/passport';
import { CompleteRecurringTaskDto, CreateRecurringTaskDto, RecurringTaskWithExcuseData, UpdateRecurringTaskDto } from './recurringTasks.dtos';
import { RecurringTasksGateway } from './recurringTasks.gatway';
import { DeleteResult } from 'typeorm';

@Controller('recurring')
@UseGuards(AuthGuard('jwt'))
export class RecurringTasksController {
  constructor(
    private readonly recurringTasksService: RecurringTasksService,
    private readonly recurringTasksGateway: RecurringTasksGateway
  ) {}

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
  async createRecurringTask(@Request() req, @Body() taskData: CreateRecurringTaskDto): Promise<RecurringTaskWithExcuseData> {
    const createdRecurringTask: RecurringTaskWithExcuseData = await this.recurringTasksService.createRecurringTask(req.user, taskData);
    this.recurringTasksGateway.broadcastRecurringTaskCreated(req.user, createdRecurringTask);
    return createdRecurringTask;
  }

  @Put('update/:id')
  @HttpCode(200)
  async updateRecurringTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateRecurringTaskDto,
  ): Promise<RecurringTaskWithExcuseData> {
    const updatedRecurringTask: RecurringTaskWithExcuseData = await this.recurringTasksService.updateRecurringTask(req.user, id, updateData);
    this.recurringTasksGateway.broadcastRecurringTaskUpdated(req.user, updatedRecurringTask);
    return updatedRecurringTask;
  }

  @Put('complete/:id')
  @HttpCode(200)
  async completeRecurringTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: CompleteRecurringTaskDto,
  ): Promise<RecurringTaskWithExcuseData> {
    const completedRecurringTask: RecurringTaskWithExcuseData = await this.recurringTasksService.completeRecurringTask(req.user, id, updateData);
    this.recurringTasksGateway.broadcastRecurringTaskUpdated(req.user, completedRecurringTask);
    return completedRecurringTask;
  }

  @Put('permcomplete/:id')
  @HttpCode(200)
  async permanentlyCompleteRecurringTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: CompleteRecurringTaskDto,
  ): Promise<RecurringTaskWithExcuseData> {
    const permanentlyCompleteRecurringTask: RecurringTaskWithExcuseData = await this.recurringTasksService.permanentlyCompleteRecurringTask(req.user, Number(id), updateData);
    this.recurringTasksGateway.broadcastRecurringTaskUpdated(req.user, permanentlyCompleteRecurringTask);
    return permanentlyCompleteRecurringTask;
  }

  @Put('uncomplete/:id')
  @HttpCode(200)
  async uncompleteRecurringTask(
    @Request() req,
    @Param('id') id: number,
  ): Promise<RecurringTaskWithExcuseData> {
    const uncompleteRecurringTask = await this.recurringTasksService.uncompleteRecurringTask(req.user, id);
    this.recurringTasksGateway.broadcastRecurringTaskUpdated(req.user, uncompleteRecurringTask);
    return uncompleteRecurringTask;
  }

  @Put('permuncomplete/:id')
  @HttpCode(200)
  async permanentlyUncompleteRecurringTask(
    @Request() req,
    @Param('id') id: number,
  ): Promise<RecurringTaskWithExcuseData> {
    const permanentlyUncompleteRecurringTask = await this.recurringTasksService.permanentlyUncompleteRecurringTask(req.user, id);
    this.recurringTasksGateway.broadcastRecurringTaskUpdated(req.user, permanentlyUncompleteRecurringTask);
    return permanentlyUncompleteRecurringTask;
  }
  
  @Delete('delete/:id')
  @HttpCode(200)
  async deleteRecurringTask(@Request() req, @Param('id') id: number): Promise<Object> {
    const deleteResult: DeleteResult = await this.recurringTasksService.deleteRecurringTask(req.user, id);

    if (deleteResult.affected) {
      this.recurringTasksGateway.broadcastRecurringTaskDeleted(req.user, id);
    }
    
    return deleteResult;
  }
}