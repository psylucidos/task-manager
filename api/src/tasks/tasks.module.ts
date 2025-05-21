import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NormalizedTasksService } from './tasks.service';
import { NormalizedTasksController } from './tasks.controller';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { TaskExcusesModule } from './taskExcuses/taskExcuses.module';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { Event } from '../events/event.entity';
import { TasksGateway } from './tasks.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, TaskManagerUser, Event, Category, RecurringTask]),
    TaskExcusesModule,
  ],
  providers: [NormalizedTasksService, TasksGateway],
  controllers: [NormalizedTasksController],
})
export class TasksModule {}