import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { Event } from './event.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Task } from 'src/tasks/task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Event, Task, TaskManagerUser, Category])],
  providers: [EventsService],
  controllers: [EventsController],
})
export class EventsModule {}