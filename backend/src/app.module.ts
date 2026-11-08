import { Logger, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ImagenesModule } from './imagenes/imagenes.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AutenticacionModule } from './autenticacion/autenticacion.module.js';
import { PublicacionesModule } from './publicaciones/publicaciones.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: async () => {
        const uri = process.env.MONGODB_URI;

        if (uri) {
          return {
            uri,
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
            maxPoolSize: 10,
            retryAttempts: 1,
            onConnectionCreate: (conexion) => {
              conexion.on('connected', () => Logger.log('Conexión a MongoDB establecida.', 'Arranque'));
            },
          };
        }

        if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
          throw new Error('MONGODB_URI es obligatorio en producción.');
        }
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const mongoMemoryServer = await MongoMemoryServer.create();
        return { uri: mongoMemoryServer.getUri() };
      },
    }),
    AutenticacionModule,
    ImagenesModule,
    UsuariosModule,
    PublicacionesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
