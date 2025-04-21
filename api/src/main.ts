import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: configService.get<string>('FRONTEND_URL')
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true
  }));
  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port);
}
bootstrap();