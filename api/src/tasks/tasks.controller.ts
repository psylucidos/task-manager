import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode, BadRequestException } from '@nestjs/common';
import { NormalizedTasksService } from './tasks.service';
import { AuthGuard } from '@nestjs/passport';
import { CreateTaskDto, UpdateTaskDto, NormalizedTask, TaskWithExcuseData } from './tasks.dtos';
import { Task } from './task.entity';
import { TasksGateway } from './tasks.gateway';
import { DeleteResult } from 'typeorm';

@Controller('tasks/normalized')
@UseGuards(AuthGuard('jwt'))
export class NormalizedTasksController {
  constructor(
    private readonly normalizedTasksService: NormalizedTasksService,
    private readonly tasksGateway: TasksGateway,
  ) {}

  private normalizeTaskList(taskList: TaskWithExcuseData[]): NormalizedTask[] {
    return taskList.map((task: TaskWithExcuseData) => this.normalizedTasksService.normalizeTask(task));
  }

  @Get('get')
  @HttpCode(200)
  async getTasks(@Request() req): Promise<NormalizedTask[]> {
    const tasksWithSubtasks: TaskWithExcuseData[] = await this.normalizedTasksService.getTasksWithSubtasks(req.user);
    const normalizedTasks: NormalizedTask[] = this.normalizeTaskList(tasksWithSubtasks);
    return normalizedTasks;
  }

  
  @Get('get/upcoming')
  @HttpCode(200)
  async getUpcomingTasks(@Request() req): Promise<NormalizedTask[]> {
    const tasksWithSubtasks: TaskWithExcuseData[] = await this.normalizedTasksService.getTasksWithDueDateWithSubtasks(req.user);
    const normalizedTasks: NormalizedTask[] = this.normalizeTaskList(tasksWithSubtasks);
    return normalizedTasks;
  }

  @Get('get/project/:project')
  @HttpCode(200)
  async getTasksByProject(@Request() req, @Param('project') projectId: number): Promise<NormalizedTask[]> {
    const tasksWithSubtasks: TaskWithExcuseData[] = await this.normalizedTasksService.getTasksByProjectWithSubtasks(req.user, projectId);
    const normalizedTasks: NormalizedTask[] = this.normalizeTaskList(tasksWithSubtasks);
    return normalizedTasks;
  }

  @Get('get/:id')
  @HttpCode(200)
  async getTaskById(
    @Request() req,
    @Param('id') id: number
  ): Promise<NormalizedTask> {
    if (typeof id !== 'number') { throw new BadRequestException('Id must be a number!'); }

    const taskWithSubtasks: TaskWithExcuseData = await this.normalizedTasksService.getTaskByIdWithSubtasks(req.user, id);
    const normalizedTask = this.normalizedTasksService.normalizeTask(taskWithSubtasks);
    return normalizedTask;
  }

  @Post('create')
  @HttpCode(201)
  async createTask(@Request() req, @Body() taskData: CreateTaskDto): Promise<NormalizedTask> {
    const createdTask: TaskWithExcuseData = await this.normalizedTasksService.createTask(req.user, taskData);
    const taskWithSubtasks: TaskWithExcuseData = await this.normalizedTasksService.getTaskByIdWithSubtasks(req.user, createdTask.id);
    const normalizedTask = this.normalizedTasksService.normalizeTask(taskWithSubtasks);
    this.tasksGateway.broadcastTaskCreated(req.user, normalizedTask);
    return normalizedTask;
  }

  @Put('update/:id')
  @HttpCode(200)
  async updateTask(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateTaskDto,
  ): Promise<NormalizedTask> {
    const updatedTask: TaskWithExcuseData = await this.normalizedTasksService.updateTask(req.user, id, updateData);
    const taskWithSubtasks: TaskWithExcuseData = await this.normalizedTasksService.getTaskByIdWithSubtasks(req.user, updatedTask.id);
    const normalizedTask = this.normalizedTasksService.normalizeTask(taskWithSubtasks);
    this.tasksGateway.broadcastTaskUpdated(req.user, normalizedTask);
    return normalizedTask;
  }

  @Delete('delete/:id')
  @HttpCode(200)
  async deleteTask(@Request() req, @Param('id') id: number): Promise<Object> {
    const deleteResult: DeleteResult = await this.normalizedTasksService.deleteTask(req.user, id);

    if (deleteResult.affected) {
      this.tasksGateway.broadcastTaskDeleted(req.user, id);
    }
    
    return deleteResult;
  }
}