import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TodoService } from './todo.service';
import { TodoController } from './todo.controller';
import { Task } from '../tasks/task.entity';
import { Event } from '../events/event.entity';
import { TaskManagerUser } from '../users/user.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { RecurringTasksModule } from 'src/recurringTasks/recurringTasks.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, RecurringTask, Event, TaskManagerUser]),
    RecurringTasksModule
  ],
  providers: [TodoService],
  controllers: [TodoController],
})
export class TodoModule {}