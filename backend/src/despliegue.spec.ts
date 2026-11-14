import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { AppModule } from './app.module.js';

describe('Aplicación completa con almacenamiento persistente para Vercel', () => {
  let mongo: MongoMemoryServer;
  let app: INestApplication;
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf1sAAAAASUVORK5CYII=', 'base64');

  async function iniciar() {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  }

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } });
    vi.stubEnv('MONGODB_URI', mongo.getUri());
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('FRONTEND_URL', 'https://frontend.example.com');
    vi.stubEnv('JWT_SECRET', 'secreto-solo-para-pruebas-de-despliegue');
    await iniciar();
  }, 30000);

  afterAll(async () => {
    await app?.close();
    await mongo?.stop();
    vi.unstubAllEnvs();
  });

  it('mantiene el JWT válido, foto y publicación al reiniciar el backend', async () => {
    const registro = await request(app.getHttpServer()).post('/autenticacion/registro').send({
      nombre: 'Ana', apellido: 'Pérez', email: 'ana@ejemplo.com', nombreUsuario: 'ana',
      fechaNacimiento: '2004-03-11', biografia: 'Me gusta programar', contrasena: 'Clave1234',
    }).expect(201);
    expect(registro.body).not.toHaveProperty('token');
    expect(registro.headers['set-cookie'][0]).toContain('Secure');
    expect(registro.headers['set-cookie'][0]).toContain('HttpOnly');
    const cookie = registro.headers['set-cookie'][0].split(';')[0];
    const foto = await request(app.getHttpServer()).post('/usuarios/mi-perfil/imagen').set('Cookie', cookie)
      .attach('imagen', png, { filename: 'avatar.png', contentType: 'image/png' }).expect(201);
    const publicacion = await request(app.getHttpServer()).post('/publicaciones').set('Cookie', cookie)
      .field('titulo', 'Con foto').field('contenido', 'Contenido persistente de la publicación')
      .attach('imagen', png, { filename: 'foto.png', contentType: 'image/png' }).expect(201);
    await app.close();
    await iniciar();
    const perfil = await request(app.getHttpServer()).get('/autenticacion/mi-perfil').set('Cookie', cookie).expect(200);
    expect(perfil.body.imagenPerfil).toBe(foto.body.imagenPerfil);
    await request(app.getHttpServer()).get(foto.body.imagenPerfil).expect('Content-Type', 'image/png').expect(200);
    const imagen = await request(app.getHttpServer()).get(publicacion.body.imagenUrl).expect(200);
    expect(Buffer.from(imagen.body).equals(png)).toBe(true);
    const listado = await request(app.getHttpServer()).get('/publicaciones?offset=0&limit=10&orden=likes')
      .set('Cookie', cookie).expect(200);
    expect(listado.body.total).toBe(1);
    expect(listado.body.publicaciones[0].id).toBe(publicacion.body.id);
    expect(listado.body.publicaciones[0].autor).toBe('ana');
    expect(listado.body.publicaciones[0]).not.toHaveProperty('autorNombre');
  }, 20000);

});
