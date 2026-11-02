import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AutenticacionModule } from './autenticacion/autenticacion.module.js';

@Module({
  imports: [AutenticacionModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
