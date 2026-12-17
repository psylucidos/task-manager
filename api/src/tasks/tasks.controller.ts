import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode, BadRequestException, Query, ParseIntPipe, ParseBoolPipe } from '@nestjs/common';
import { NormalizedTasksService } from './tasks.service';
import { AuthGuard } from '@nestjs/passport';
import { CreateTaskDto, UpdateTaskDto, NormalizedTask, TaskWithExcuseData } from './tasks.dtos';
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

  // ?completed=true|false optionally filters by completion
  @Get('get')
  @HttpCode(200)
  async getTasks(
    @Request() req,
    @Query('completed', new ParseBoolPipe({ optional: true })) completed?: boolean,
  ): Promise<NormalizedTask[]> {
    const tasksWithSubtasks: TaskWithExcuseData[] = await this.normalizedTasksService.getTasksWithSubtasks(req.user, completed);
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

  // ?completed=true|false optionally filters by completion
  @Get('get/project/:project')
  @HttpCode(200)
  async getTasksByProject(
    @Request() req,
    @Param('project', ParseIntPipe) projectId: number,
    @Query('completed', new ParseBoolPipe({ optional: true })) completed?: boolean,
  ): Promise<NormalizedTask[]> {
    const tasksWithSubtasks: TaskWithExcuseData[] = await this.normalizedTasksService.getTasksByProjectWithSubtasks(req.user, projectId, completed);
    const normalizedTasks: NormalizedTask[] = this.normalizeTaskList(tasksWithSubtasks);
    return normalizedTasks;
  }

  // Lazy loading: completed tasks directly under ?parentTaskId=, or top level tasks when omitted
  @Get('get/project/:project/completed')
  @HttpCode(200)
  async getCompletedTasksByProject(
    @Request() req,
    @Param('project', ParseIntPipe) projectId: number,
    @Query('parentTaskId', new ParseIntPipe({ optional: true })) parentTaskId?: number,
  ): Promise<NormalizedTask[]> {
    const tasksWithSubtasks: TaskWithExcuseData[] = await this.normalizedTasksService.getCompletedTasksByProjectAndParent(req.user, projectId, parentTaskId ?? null);
    return this.normalizeTaskList(tasksWithSubtasks);
  }

  // Ids of completed top level tasks, so the frontend knows what can be lazy loaded
  @Get('get/project/:project/completed/ids')
  @HttpCode(200)
  async getCompletedRootTaskIdsByProject(
    @Request() req,
    @Param('project', ParseIntPipe) projectId: number,
  ): Promise<number[]> {
    return this.normalizedTasksService.getCompletedRootTaskIdsByProject(req.user, projectId);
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