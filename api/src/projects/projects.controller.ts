import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { Project } from './project.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateProjectDto, UpdateProjectDto } from './projects.dtos';

@Controller('projects')
@UseGuards(AuthGuard('jwt'))
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get('get')
  @HttpCode(200)
  getProjects(@Request() req): Promise<Project[]> {
    return this.projectsService.findProjects(req.user);
  }

  @Get('get/:id')
  @HttpCode(200)
  getProjectById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<Project> {
    return this.projectsService.findProjectById(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createProject(@Request() req, @Body() projectData: CreateProjectDto): Promise<Project> {
    const { name } = projectData;
    return this.projectsService.createProject(req.user, name);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateProject(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateProjectDto,
  ): Promise<Project> {
    return this.projectsService.updateProject(req.user, id, updateData);
  }

  @Delete('delete/:id')
  @HttpCode(200)
  deleteProjectById(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.projectsService.deleteProject(req.user, id);
  }
}