import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  app.enableCors();
  await app.listen(3333);
  console.log('API listening on http://localhost:3333');
}

bootstrap().catch(err => {
  console.error(err);
  process.exit(1);
});
