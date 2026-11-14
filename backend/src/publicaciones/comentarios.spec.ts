import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { AppModule } from '../app.module.js';
import { Publicacion } from './publicacion.schema.js';

describe('Comentarios por HTTP con JWT y MongoDB', () => {
  let app: INestApplication;
  let mongo: MongoMemoryServer;
  let modelo: Model<any>;
  let autorId: string;
  let cookie: string;
  let cookieAjena: string;
  let id: string;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } });
    vi.stubEnv('MONGODB_URI', mongo.getUri());
    vi.stubEnv('JWT_SECRET', 'secreto-exclusivo-de-pruebas-comentarios');
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
    modelo = modulo.get(getModelToken(Publicacion.name));
    const registrar = (nombreUsuario: string) => request(app.getHttpServer()).post('/autenticacion/registro').send({
      nombre: 'Ana', apellido: 'Pérez', fechaNacimiento: '2000-01-01', biografia: 'Prueba',
      nombreUsuario, email: `${nombreUsuario}@ejemplo.com`, contrasena: 'Clave1234',
    }).expect(201);
    const autor = await registrar('autora');
    const otro = await registrar('otra');
    autorId = autor.body.usuario.id;
    cookie = autor.headers['set-cookie'][0].split(';')[0];
    cookieAjena = otro.headers['set-cookie'][0].split(';')[0];
  }, 30000);

  beforeEach(async () => {
    await modelo.deleteMany({});
    const documento = await modelo.create({ titulo: 'Título', cuerpo: 'Contenido de prueba', autorId, autorEmail: 'autora@ejemplo.com' });
    id = documento.id;
  });

  afterAll(async () => { await app?.close(); await mongo?.stop(); vi.unstubAllEnvs(); });

  const ruta = () => `/publicaciones/${id}/comentarios`;

  it('crea con el autor de la sesión, lista por páginas y permite editar solamente al autor', async () => {
    const creada = await request(app.getHttpServer()).post(ruta()).set('Cookie', cookie).send({ texto: ' Hola mundo ' }).expect(201);
    expect(creada.body).toMatchObject({ autorId, autor: 'autora', texto: 'Hola mundo', modificado: false });
    expect(creada.body.creadoEn).toBeTruthy();
    await request(app.getHttpServer()).put(`${ruta()}/${creada.body._id}`).set('Cookie', cookieAjena)
      .send({ texto: 'Ajeno' }).expect(403);
    await request(app.getHttpServer()).put(`${ruta()}/${creada.body._id}`).set('Cookie', cookie)
      .send({ texto: 'Editado' }).expect(200);
    const listado = await request(app.getHttpServer()).get(ruta()).set('Cookie', cookie).expect(200);
    expect(listado.body.comentarios[0]).toMatchObject({ texto: 'Editado', modificado: true, autorId });
    expect(listado.body.total).toBe(1);
    const detalle = await request(app.getHttpServer()).get(`/publicaciones/${id}`).set('Cookie', cookie).expect(200);
    expect(detalle.body).not.toHaveProperty('comentarios');
  });

  it('ordena los más nuevos primero y no repite elementos al paginar', async () => {
    const comentarios = Array.from({ length: 7 }, (_, i) => ({
      _id: new Types.ObjectId(), autorId, autor: 'autora', texto: `Comentario ${i}`,
      creadoEn: new Date(2026, 0, i + 1),
    }));
    await modelo.updateOne({ _id: id }, { $set: { comentarios } });
    const primera = await request(app.getHttpServer()).get(`${ruta()}?offset=0&limit=5`).set('Cookie', cookie).expect(200);
    const segunda = await request(app.getHttpServer()).get(`${ruta()}?offset=5&limit=5`).set('Cookie', cookie).expect(200);
    expect(primera.body.total).toBe(7);
    expect([...primera.body.comentarios, ...segunda.body.comentarios].map((c: any) => c.texto))
      .toEqual([6, 5, 4, 3, 2, 1, 0].map((i) => `Comentario ${i}`));
  });

  it('rechaza texto vacío, datos extra y paginación inválida', async () => {
    for (const datos of [{ texto: '   ' }, { texto: 'a'.repeat(501) }, { texto: 'Hola', autorId: 'impostor' }]) {
      await request(app.getHttpServer()).post(ruta()).set('Cookie', cookie).send(datos).expect(400);
    }
    for (const consulta of ['offset=-1', 'limit=0', 'limit=51', 'offset=abc']) {
      await request(app.getHttpServer()).get(`${ruta()}?${consulta}`).set('Cookie', cookie).expect(400);
    }
    await request(app.getHttpServer()).get('/publicaciones/invalido/comentarios').set('Cookie', cookie).expect(400);
  });

  it('protege las rutas y rechaza publicaciones eliminadas o comentarios inexistentes', async () => {
    await request(app.getHttpServer()).get(ruta()).expect(401);
    await request(app.getHttpServer()).post(ruta()).send({ texto: 'Hola' }).expect(401);
    await request(app.getHttpServer()).put(`${ruta()}/${new Types.ObjectId()}`).set('Cookie', cookie).send({ texto: 'Hola' }).expect(404);
    await modelo.updateOne({ _id: id }, { $set: { eliminada: true } });
    await request(app.getHttpServer()).get(ruta()).set('Cookie', cookie).expect(404);
    await request(app.getHttpServer()).post(ruta()).set('Cookie', cookie).send({ texto: 'Hola' }).expect(404);
  });
});
