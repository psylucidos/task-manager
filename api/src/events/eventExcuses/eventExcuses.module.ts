import { Module } from '@nestjs/common';
import { EventExcusesService } from './eventExcuses.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventExcusesController } from './eventExcuses.controller';
import { TaskManagerUser } from '../../users/user.entity';
import { EventExcuse } from './eventExcuse.entity';
import { Event } from '../event.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EventExcuse, TaskManagerUser, Event])],
  providers: [EventExcusesService],
  controllers: [EventExcusesController],
  exports: [EventExcusesService],
})
export class EventExcusesModule {}