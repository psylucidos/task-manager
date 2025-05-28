import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Event } from '../events/event.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Task } from '../tasks/task.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { RecurringTaskCompletion } from 'src/recurringTasks/recurringTask.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Event, RecurringTaskCompletion, Task, TaskManagerUser])
  ],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}