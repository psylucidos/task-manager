import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecurringTasksService } from './recurringTasks.service';
import { RecurringTasksController } from './recurringTasks.controller';
import { Task } from '../tasks/task.entity';
import { RecurringTask, RecurringTaskCompletion } from './recurringTask.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RecurringTask, RecurringTaskCompletion, Task, TaskManagerUser, Category])],
  providers: [RecurringTasksService],
  controllers: [RecurringTasksController],
})
export class RecurringTasksModule {}