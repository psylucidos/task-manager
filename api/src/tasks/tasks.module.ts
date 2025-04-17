import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NormalizedTasksService, TasksService } from './tasks.service';
import { TasksController, NormalizedTasksController } from './tasks.controller';
import { Task } from './task.entity';
import { TaskManagerUser } from 'src/users/user.entity';
import { Category } from 'src/categories/category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Task, TaskManagerUser, Category])],
  providers: [TasksService, NormalizedTasksService],
  controllers: [TasksController, NormalizedTasksController],
})
export class TasksModule {}