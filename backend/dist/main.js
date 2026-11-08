import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as express from 'express';
import { join } from 'node:path';
import { AppModule } from './app.module.js';
async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    if (process.env.VERCEL && !process.env.FRONTEND_URL) {
        throw new Error('FRONTEND_URL es obligatorio en Vercel.');
    }
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.enableCors({
        origin: process.env.FRONTEND_URL ?? 'http://localhost:4200',
        credentials: true,
    });
    app.use((_solicitud, respuesta, siguiente) => {
        respuesta.setHeader('Cache-Control', 'no-store');
        siguiente();
    });
    if (!process.env.VERCEL)
        app.use('/uploads', express.static(join(process.cwd(), 'uploads')));
    await app.listen(process.env.PORT ?? 49152);
}
await bootstrap();
//# sourceMappingURL=main.js.map