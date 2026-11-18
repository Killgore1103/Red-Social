import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { AppModule } from '../app.module.js';

describe('Edición del propio perfil', () => {
  let mongo: MongoMemoryServer;
  let app: INestApplication;
  let cookie: string;
  let otroId: string;
  const datos = { nombre: 'Ana', apellido: 'Pérez', nombreUsuario: 'ana', email: 'ana@ejemplo.com', fechaNacimiento: '2000-01-02', biografia: 'Mi biografía' };

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } });
    vi.stubEnv('MONGODB_URI', mongo.getUri());
    vi.stubEnv('JWT_SECRET', 'clave-para-pruebas-de-perfil');
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    const otro = await request(app.getHttpServer()).post('/autenticacion/registro').send({ ...datos, nombreUsuario: 'otro', email: 'otro@ejemplo.com', contrasena: 'Clave1234' }).expect(201);
    otroId = otro.body.usuario.id;
    const registro = await request(app.getHttpServer()).post('/autenticacion/registro').send({ ...datos, contrasena: 'Clave1234' }).expect(201);
    cookie = registro.headers['set-cookie'][0].split(';')[0];
  }, 30000);

  afterAll(async () => { await app?.close(); await mongo?.stop(); vi.unstubAllEnvs(); });

  it('requiere una sesión válida', async () => {
    await request(app.getHttpServer()).put('/usuarios/mi-perfil').send(datos).expect(401);
  });

  it('rechaza datos inválidos y campos que permitirían modificar otro usuario o rol', async () => {
    await request(app.getHttpServer()).put('/usuarios/mi-perfil').set('Cookie', cookie).send({ ...datos, biografia: ' ' }).expect(400);
    await request(app.getHttpServer()).put('/usuarios/mi-perfil').set('Cookie', cookie).send({ ...datos, fechaNacimiento: '2000-02-31' }).expect(400);
    for (const extra of [{ id: otroId }, { perfil: 'administrador' }, { contrasena: 'Otra1234' }]) {
      await request(app.getHttpServer()).put('/usuarios/mi-perfil').set('Cookie', cookie).send({ ...datos, ...extra }).expect(400);
    }
  });

  it('rechaza correo o usuario duplicados sin modificar la cuenta', async () => {
    for (const extra of [{ email: 'OTRO@ejemplo.com' }, { nombreUsuario: 'OTRO' }]) {
      await request(app.getHttpServer()).put('/usuarios/mi-perfil').set('Cookie', cookie).send({ ...datos, ...extra }).expect(409);
    }
    const perfil = await request(app.getHttpServer()).get('/usuarios/mi-perfil').set('Cookie', cookie).expect(200);
    expect(perfil.body.email).toBe(datos.email);
  });

  it('guarda los datos propios, renueva la cookie y permite ingresar con el usuario actualizado', async () => {
    const cambios = { ...datos, nombre: ' Ana María ', nombreUsuario: 'NUEVA', email: 'NUEVA@ejemplo.com', biografia: 'Nueva biografía' };
    const respuesta = await request(app.getHttpServer()).put('/usuarios/mi-perfil').set('Cookie', cookie).send(cambios).expect(200);
    expect(respuesta.body).toMatchObject({ nombre: 'Ana María', nombreUsuario: 'nueva', email: 'nueva@ejemplo.com', perfil: 'usuario' });
    expect(respuesta.body).not.toHaveProperty('contrasena');
    expect(respuesta.body.venceEn).toBeGreaterThan(Date.now());
    const nuevaCookie = respuesta.headers['set-cookie'][0].split(';')[0];
    const perfil = await request(app.getHttpServer()).get('/usuarios/mi-perfil').set('Cookie', nuevaCookie).expect(200);
    expect(perfil.body.biografia).toBe('Nueva biografía');
    const otro = await request(app.getHttpServer()).get(`/usuarios/perfil/${otroId}`).set('Cookie', nuevaCookie).expect(200);
    expect(otro.body.email).toBe('otro@ejemplo.com');
    await request(app.getHttpServer()).post('/autenticacion/iniciar-sesion').send({ nombreUsuario: 'nueva', contrasena: 'Clave1234' }).expect(201);
  });
});
