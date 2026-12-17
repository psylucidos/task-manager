import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { AuthenticatedSocketIoAdapter } from './auth/socket.adapter';
import { maintenanceMiddleware } from './common/maintenance.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  // Must be registered first so it runs before the API routes and the static frontend
  app.use(maintenanceMiddleware());
  app.setGlobalPrefix('api');
  app.useWebSocketAdapter(new AuthenticatedSocketIoAdapter(app));
  app.enableCors({
    origin: configService.get<string>('FRONTEND_URL')
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true
  }));
  const port = configService.get<number>('PORT') || 3000;
  const host = configService.get<string>('HOST');
  await (host ? app.listen(port, host) : app.listen(port));
}
bootstrap();