import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './project.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Task } from 'src/tasks/task.entity';
import { Event } from 'src/events/event.entity';
import { RecurringTask } from 'src/recurringTasks/recurringTask.entity';
import { TasksGateway } from 'src/tasks/tasks.gateway';
import { EventsGateway } from 'src/events/events.gateway';
import { RecurringTasksGateway } from 'src/recurringTasks/recurringTasks.gatway';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(RecurringTask)
    private recurringTasksRepository: Repository<RecurringTask>,
    private readonly tasksGateway: TasksGateway,
    private readonly eventsGateway: EventsGateway,
    private readonly recurringTasksGateway: RecurringTasksGateway,
  ) {}

  async findProjects(owner: TaskManagerUser): Promise<Project[]> {
    return this.projectsRepository.find({ where: { owner: { id: owner.id } } });
  }

  async findProjectById(owner: TaskManagerUser, id: number): Promise<Project | undefined> {
    return this.projectsRepository.findOne({ where: { id, owner: { id: owner.id } } });
  }

  async createProject(owner: TaskManagerUser, projectName: string): Promise<Project> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    
    if (user) {
      const project: Project = this.projectsRepository.create({ name: projectName, owner: user });
      const createdProject: Project = await this.projectsRepository.save(project);
      delete createdProject.owner;
      return createdProject;
    } else {
      throw new NotFoundException('Cannot create project! User does not exist!');
    }
  }

  async updateProject(owner: TaskManagerUser, id: number, updateData: Partial<Project>): Promise<Project> {
    const projectToBeUpdated: Project = await this.projectsRepository.findOne({ where: { id, owner: { id: owner.id } } });

    if (projectToBeUpdated.isBaseProject) { throw new ForbiddenException('Cannot update base project!'); }

    if (projectToBeUpdated) {
      Object.assign(projectToBeUpdated, updateData); // update the existing project object locally

      return this.projectsRepository.save(projectToBeUpdated);
    } else {
      throw new NotFoundException('Project not found!');
    }
  }

  async deleteProject(owner: TaskManagerUser, id: number): Promise<Object> {
    const project: Project = await this.projectsRepository.findOne({ where: { id, owner: { id: owner.id } } });

    if (project) {
      if (project.isBaseProject) { throw new ForbiddenException('Cannot delete base project!'); }

      const tasksToBeDeleted: Task[] = await this.tasksRepository.find({
        where: {
          projectId: project.id,
        },
      });
      for (let i = 0; i < tasksToBeDeleted.length; i += 1) {
        this.tasksGateway.broadcastTaskDeleted(owner, tasksToBeDeleted[i].id);
      }

      const eventsToBeDeleted: Event[] = await this.eventsRepository.find({
        where: {
          projectId: project.id,
        },
      });
      for (let i = 0; i < eventsToBeDeleted.length; i += 1) {
        this.eventsGateway.broadcastEventDeleted(owner, eventsToBeDeleted[i].id);
      }

      const recurringTasksToBeDeleted: RecurringTask[] = await this.recurringTasksRepository.find({
        where: {
          projectId: project.id,
        },
      });
      for (let i = 0; i < recurringTasksToBeDeleted.length; i += 1) {
        this.recurringTasksGateway.broadcastRecurringTaskDeleted(owner, recurringTasksToBeDeleted[i].id);
      }
      
      return this.projectsRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new NotFoundException('Project not found!');
    }
  }
}