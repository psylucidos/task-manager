import { Module } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './category.entity';
import { CategoriesController } from './categories.controller';
import { TaskManagerUser } from '../users/user.entity';
import { TasksGateway } from 'src/tasks/tasks.gateway';
import { EventsGateway } from 'src/events/events.gateway';
import { RecurringTasksGateway } from 'src/recurringTasks/recurringTasks.gatway';
import { Event } from 'src/events/event.entity';
import { RecurringTask } from 'src/recurringTasks/recurringTask.entity';
import { Task } from 'src/tasks/task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Category, TaskManagerUser, Task, Event, RecurringTask])],
  providers: [CategoriesService, TasksGateway, EventsGateway, RecurringTasksGateway],
  controllers: [CategoriesController],
  exports: [CategoriesService],
})
export class CategoriesModule {}