import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { AuthenticationGuard } from './common/guard/authentication/authentication.guard.js';
import { WatchInterceptor } from './common/interceptor/watch.interceptor.js';
import { LanguageInterceptor } from './common/interceptor/language.interceptor.js';
import { TransformInterceptor } from './common/interceptor/response.interceptor.js';
import express from 'express';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    forbidNonWhitelisted: true,
    stopAtFirstError: true,
  }))
  app.use("/assets", express.static('./assets'))
  app.useGlobalInterceptors(new WatchInterceptor(),new LanguageInterceptor(),new TransformInterceptor())
  const port = process.env.PORT ?? 3000
  await app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
}

await bootstrap()