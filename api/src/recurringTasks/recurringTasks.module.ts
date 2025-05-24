import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecurringTasksService } from './recurringTasks.service';
import { RecurringTasksController } from './recurringTasks.controller';
import { Task } from '../tasks/task.entity';
import { RecurringTask, RecurringTaskCompletion } from './recurringTask.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { RecurringTaskExcusesModule } from './recurringTaskExcuses/recurringTaskExcuses.module';
import { RecurringTasksGateway } from './recurringTasks.gatway';

@Module({
  imports: [
    TypeOrmModule.forFeature([RecurringTask, RecurringTaskCompletion, Task, TaskManagerUser, Category]),
    RecurringTaskExcusesModule,
  ],
  providers: [RecurringTasksService, RecurringTasksGateway],
  controllers: [RecurringTasksController],
})
export class RecurringTasksModule {}