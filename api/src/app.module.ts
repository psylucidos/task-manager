import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksModule } from './tasks/tasks.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { Task } from './tasks/task.entity';
import { TaskManagerUser } from './users/user.entity';
import { ConfigModule } from '@nestjs/config';
import { LoggerMiddleware } from './common/logger.middleware';
import { CategoryModule } from './category/category.module';
import { Category } from './category/category.entity';
import { Excuse } from './excuse/excuse.entity';
import { ExcuseModule } from './excuse/excuse.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: process.env.DBusername,
      password: process.env.DBpassword,
      database: process.env.DBname,
      entities: [Task, TaskManagerUser, Category, Excuse],
      synchronize: true,
    }),
    ConfigModule.forRoot({
      isGlobal: true, // Make ConfigModule global
    }),
    TasksModule,
    UsersModule,
    CategoryModule,
    AuthModule,
    ExcuseModule
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes('auth', 'tasks', 'users');
  }
}