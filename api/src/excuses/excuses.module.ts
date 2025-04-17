import { Module } from '@nestjs/common';
import { ExcusesService } from './excuses.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Excuse } from './excuse.entity';
import { ExcusesController } from './excuses.controller';
import { TaskManagerUser } from '../users/user.entity';
import { Task } from '../tasks/task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Excuse, TaskManagerUser, Task])],
  providers: [ExcusesService],
  controllers: [ExcusesController],
  exports: [ExcusesService],
})
export class ExcusesModule {}