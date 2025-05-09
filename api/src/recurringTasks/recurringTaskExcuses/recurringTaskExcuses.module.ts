import { Module } from '@nestjs/common';
import { RecurringTaskExcusesService } from './recurringTaskExcuses.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecurringTaskExcusesController } from './recurringTaskExcuses.controller';
import { TaskManagerUser } from '../../users/user.entity';
import { RecurringTaskExcuse } from './recurringTaskExcuse.entity';
import { RecurringTask } from '../recurringTask.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RecurringTaskExcuse, TaskManagerUser, RecurringTask])],
  providers: [RecurringTaskExcusesService],
  controllers: [RecurringTaskExcusesController],
  exports: [RecurringTaskExcusesService],
})
export class RecurringTaskExcusesModule {}