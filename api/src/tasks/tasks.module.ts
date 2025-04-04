import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { Task } from './task.entity';
import { TaskManagerUser } from 'src/users/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Task, TaskManagerUser])],
  providers: [TasksService],
  controllers: [TasksController],
})
export class TasksModule {}