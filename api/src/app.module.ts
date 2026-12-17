import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { LoggerMiddleware } from './common/logger.middleware';
import { MailService } from './mail.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health.controller';

import { AuthModule } from './auth/auth.module';

import { TasksModule } from './tasks/tasks.module';
import { Task } from './tasks/task.entity';
import { TaskExcuse } from './tasks/taskExcuses/taskExcuse.entity';
import { MiniTask } from './tasks/miniTasks/miniTask.entity';

import { UsersModule } from './users/users.module';
import { TaskManagerUser } from './users/user.entity';

import { ProjectsModule } from './projects/projects.module';
import { Project } from './projects/project.entity';

import { EventsModule } from './events/events.module';
import { Event } from './events/event.entity';
import { EventExcuse } from './events/eventExcuses/eventExcuse.entity';

import { RecurringTasksModule } from './recurringTasks/recurringTasks.module';
import { RecurringTask, RecurringTaskCompletion } from './recurringTasks/recurringTask.entity';
import { RecurringTaskExcuse } from './recurringTasks/recurringTaskExcuses/recurringTaskExcuse.entity';

import { TodoModule } from './todo/todo.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      entities: [
        Task,
        RecurringTask,
        RecurringTaskCompletion,
        Event,
        TaskManagerUser,
        Project,
        TaskExcuse,
        RecurringTaskExcuse,
        EventExcuse,
        MiniTask
      ],
      synchronize: true,
    }),
    ConfigModule.forRoot({
      isGlobal: true, // Make ConfigModule global
    }),
    TasksModule,
    UsersModule,
    ProjectsModule,
    AuthModule,
    EventsModule,
    RecurringTasksModule,
    TodoModule,
    DashboardModule,
    // In production (docker) the built frontend is served from STATIC_ROOT on the same origin as the API
    ...(process.env.STATIC_ROOT
      ? [ServeStaticModule.forRoot({
          rootPath: process.env.STATIC_ROOT,
          exclude: ['/api/{*path}'],
        })]
      : []),
  ],
  providers: [AppService, MailService],
  controllers: [AppController, HealthController]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .exclude('health') // polled by the docker healthcheck
      .forRoutes('*path');
  }
}