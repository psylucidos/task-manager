import { Module } from '@nestjs/common';
import { TaskExcusesService } from './taskExcuses.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskExcuse } from './taskExcuse.entity';
import { TaskExcusesController } from './taskExcuses.controller';
import { TaskManagerUser } from '../../users/user.entity';
import { Task } from '../task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TaskExcuse, TaskManagerUser, Task])],
  providers: [TaskExcusesService],
  controllers: [TaskExcusesController],
  exports: [TaskExcusesService],
})
export class TaskExcusesModule {}