import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerMiddleware } from './common/logger.middleware';
import { MailService } from './mail.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { TasksModule } from './tasks/tasks.module';
import { Task } from './tasks/task.entity';

import { UsersModule } from './users/users.module';
import { TaskManagerUser } from './users/user.entity';

import { AuthModule } from './auth/auth.module';

import { CategoriesModule } from './categories/categories.module';
import { Category } from './categories/category.entity';

import { ExcusesModule } from './excuses/excuses.module';
import { Excuse } from './excuses/excuse.entity';


@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      entities: [Task, TaskManagerUser, Category, Excuse],
      synchronize: true,
    }),
    ConfigModule.forRoot({
      isGlobal: true, // Make ConfigModule global
    }),
    TasksModule,
    UsersModule,
    CategoriesModule,
    AuthModule,
    ExcusesModule
  ],
  providers: [AppService, MailService],
  controllers: [AppController]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes('auth', 'tasks', 'users', 'categories', 'excuses', '');
  }
}