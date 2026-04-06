import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskManagerUser } from './user.entity';
import { UsersController } from './users.controller';
import { Project } from '../projects/project.entity';
import { MailService } from '../mail.service';

@Module({
  imports: [TypeOrmModule.forFeature([TaskManagerUser, Project])],
  providers: [UsersService, MailService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}