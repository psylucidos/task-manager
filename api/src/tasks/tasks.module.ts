import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NormalizedTasksService } from './tasks.service';
import { NormalizedTasksController } from './tasks.controller';
import { Task } from './task.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { RecurringTask } from 'src/recurringTasks/recurringTask.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Task, RecurringTask, TaskManagerUser, Category])],
  providers: [NormalizedTasksService],
  controllers: [NormalizedTasksController],
})
export class TasksModule {}