import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Event } from '../events/event.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Task } from '../tasks/task.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { RecurringTask, RecurringTaskCompletion } from 'src/recurringTasks/recurringTask.entity';
import { RecurringTasksModule } from 'src/recurringTasks/recurringTasks.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Event, RecurringTask, RecurringTaskCompletion, Task, TaskManagerUser]),
    RecurringTasksModule,
  ],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}