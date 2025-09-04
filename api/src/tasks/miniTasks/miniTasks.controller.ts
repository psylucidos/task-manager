import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { MiniTasksService } from './miniTasks.service';
import { AuthGuard } from '@nestjs/passport';
import { CreateTaskDto, UpdateTaskDto } from './miniTasks.dtos';
import { MiniTask } from './miniTask.entity';
import { MiniTasksGateway } from './miniTasks.gateway';
import { DeleteResult } from 'typeorm';

@Controller('tasks/mini')
@UseGuards(AuthGuard('jwt'))
export class MiniTasksController {
  constructor(
    private readonly miniTasksService: MiniTasksService,
    private readonly miniTasksGateway: MiniTasksGateway,
  ) {}

  @Get('get')
  @HttpCode(200)
  async getMiniTasks(@Request() req): Promise<MiniTask[]> {
    const miniTasks: MiniTask[] = await this.miniTasksService.getMiniTasks(req.user);
    return miniTasks;
  }

  @Get('get/:id')
  @HttpCode(200)
  async getMiniTaskById(
    @Request() req,
    @Param('id') id: number
  ): Promise<MiniTask> {
    const miniTask: MiniTask = await this.miniTasksService.getMiniTaskById(req.user, id);
    return miniTask;
  }

  @Post('create')
  @HttpCode(201)
  async createMiniTask(@Request() req, @Body() taskData: CreateTaskDto): Promise<MiniTask> {
    const createdMiniTask: MiniTask = await this.miniTasksService.createMiniTask(req.user, taskData);
    this.miniTasksGateway.broadcastMiniTaskCreated(req.user, createdMiniTask);
    return createdMiniTask;
  }

  @Put('update/:id')
  @HttpCode(200)
  async updateMiniTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateTaskDto,
  ): Promise<MiniTask> {
    const updatedMiniTask: MiniTask = await this.miniTasksService.updateMiniTask(req.user, id, updateData);
    this.miniTasksGateway.broadcastMiniTaskUpdated(req.user, updatedMiniTask);
    return updatedMiniTask;
  }

  @Delete('delete/:id')
  @HttpCode(200)
  async deleteMiniTask(@Request() req, @Param('id') id: number): Promise<Object> {
    const deleteResult: DeleteResult = await this.miniTasksService.deleteMiniTask(req.user, id);

    if (deleteResult.affected) {
      this.miniTasksGateway.broadcastMiniTaskDeleted(req.user, id);
    }
    
    return deleteResult;
  }
}