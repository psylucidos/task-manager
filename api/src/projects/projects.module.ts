import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from './project.entity';
import { ProjectsController } from './projects.controller';
import { TaskManagerUser } from '../users/user.entity';
import { TasksGateway } from '../tasks/tasks.gateway';
import { EventsGateway } from '../events/events.gateway';
import { RecurringTasksGateway } from '../recurringTasks/recurringTasks.gatway';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { Task } from '../tasks/task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Project, TaskManagerUser, Task, Event, RecurringTask])],
  providers: [ProjectsService, TasksGateway, EventsGateway, RecurringTasksGateway],
  controllers: [ProjectsController],
  exports: [ProjectsService],
})
export class ProjectsModule {}