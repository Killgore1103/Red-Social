import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { AppModule } from '../app.module.js';

describe('Listado administrativo de usuarios', () => {
  let mongo: MongoMemoryServer;
  let app: INestApplication;
  let cookieUsuario: string;
  let cookieAdmin: string;
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } });
    vi.stubEnv('MONGODB_URI', mongo.getUri());
    vi.stubEnv('JWT_SECRET', 'clave-para-listado-de-usuarios');
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    await app.init();
    for (const perfil of ['usuario', 'administrador']) {
      const respuesta = await request(app.getHttpServer()).post('/autenticacion/registro').send({
        nombre: 'Ana', apellido: 'Pérez', nombreUsuario: perfil, email: `${perfil}@ejemplo.com`,
        contrasena: 'Clave1234', fechaNacimiento: '2000-01-02', biografia: 'Mi perfil', perfil,
      }).expect(201);
      const cookie = respuesta.headers['set-cookie'][0].split(';')[0];
      if (perfil === 'usuario') cookieUsuario = cookie;
      else cookieAdmin = cookie;
    }
  }, 30000);
  afterAll(async () => { await app?.close(); await mongo?.stop(); vi.unstubAllEnvs(); });

  it('rechaza peticiones sin sesión', async () => {
    await request(app.getHttpServer()).get('/usuarios').expect(401);
  });
  it('rechaza usuarios comunes aunque tengan sesión', async () => {
    await request(app.getHttpServer()).get('/usuarios').set('Cookie', cookieUsuario).expect(403);
  });
  it('permite al administrador listar las cuentas ordenadas sin contraseñas', async () => {
    const respuesta = await request(app.getHttpServer()).get('/usuarios').set('Cookie', cookieAdmin).expect(200);
    expect(respuesta.body.map((usuario: any) => usuario.nombreUsuario)).toEqual(['administrador', 'usuario']);
    for (const usuario of respuesta.body) {
      expect(usuario).not.toHaveProperty('contrasena');
      expect(usuario).toHaveProperty('id');
      expect(usuario).toHaveProperty('perfil');
    }
  });
});
