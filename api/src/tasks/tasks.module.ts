import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NormalizedTasksService } from './tasks.service';
import { NormalizedTasksController } from './tasks.controller';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { TaskExcusesModule } from './taskExcuses/taskExcuses.module';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { Event } from '../events/event.entity';
import { TasksGateway } from './tasks.gateway';
import { EventsGateway } from 'src/events/events.gateway';
import { RecurringTasksGateway } from 'src/recurringTasks/recurringTasks.gatway';
import { MiniTasksModule } from './miniTasks/miniTasks.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, TaskManagerUser, Event, Project, RecurringTask]),
    TaskExcusesModule,
    MiniTasksModule,
  ],
  providers: [NormalizedTasksService, TasksGateway, EventsGateway, RecurringTasksGateway],
  controllers: [NormalizedTasksController],
})
export class TasksModule {}