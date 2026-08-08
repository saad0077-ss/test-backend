import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: false,
      transform: true,
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');

  console.log('==================================');
  console.log('🚀 Nelt Test Server Started (NestJS)');
  console.log(`🌍 Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`📡 Server      : http://0.0.0.0:${port}`);
  console.log('==================================');
}

bootstrap();
