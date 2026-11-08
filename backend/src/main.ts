import 'dotenv/config';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as express from 'express';
import { join } from 'node:path';
import { AppModule } from './app.module.js';

async function bootstrap() {
  Logger.log(
    `Iniciando backend. MongoDB configurado: ${Boolean(process.env.MONGODB_URI)}. Frontend configurado: ${Boolean(process.env.FRONTEND_URL)}.`,
    'Arranque',
  );
  if (process.env.VERCEL_GIT_COMMIT_SHA) {
    Logger.log(`Commit: ${process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 8)}`, 'Arranque');
  }
  if (process.env.VERCEL && !process.env.FRONTEND_URL) {
    throw new Error('FRONTEND_URL es obligatorio en Vercel.');
  }
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:4200',
    credentials: true,
  });
  app.use((_solicitud: express.Request, respuesta: express.Response, siguiente: express.NextFunction) => {
    respuesta.setHeader('Cache-Control', 'no-store');
    siguiente();
  });
  // Compatibilidad con imágenes locales antiguas; en Vercel se sirven desde MongoDB.
  if (!process.env.VERCEL) app.use('/uploads', express.static(join(process.cwd(), 'uploads')));
  await app.listen(process.env.PORT ?? 49152);
  Logger.log('Backend listo para recibir peticiones.', 'Arranque');
}
void bootstrap().catch((error: unknown) => {
  Logger.error(
    error instanceof Error ? error.stack : 'No se pudo iniciar el backend.',
    undefined,
    'Arranque',
  );
  process.exitCode = 1;
});
