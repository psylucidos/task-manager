import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MiniTasksService } from './miniTasks.service';
import { MiniTasksController } from './miniTasks.controller';
import { MiniTask } from './miniTask.entity';
import { TaskManagerUser } from '../../users/user.entity';
import { MiniTasksGateway } from './miniTasks.gateway';
import { Task } from '../task.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([MiniTask, Task, TaskManagerUser]),
  ],
  providers: [MiniTasksService, MiniTasksGateway],
  controllers: [MiniTasksController],
})
export class MiniTasksModule {}