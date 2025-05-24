import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { Event } from './event.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Task } from '../tasks/task.entity';
import { EventExcusesModule } from './eventExcuses/eventExcuses.module';
import { EventsGateway } from './events.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([Event, Task, TaskManagerUser, Category]),
    EventExcusesModule
  ],
  providers: [EventsService, EventsGateway],
  controllers: [EventsController],
})
export class EventsModule {}