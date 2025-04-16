import { Module } from '@nestjs/common';
import { ExcuseService } from './excuse.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Excuse } from './excuse.entity';
import { ExcuseController } from './excuse.controller';
import { TaskManagerUser } from 'src/users/user.entity';
import { Task } from 'src/tasks/task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Excuse, TaskManagerUser, Task])],
  providers: [ExcuseService],
  controllers: [ExcuseController],
  exports: [ExcuseService],
})
export class ExcuseModule {}