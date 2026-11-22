import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { AppModule } from '../app.module.js';
import { Publicacion } from './publicacion.schema.js';

describe('Estadísticas de publicaciones por usuario', () => {
  let mongo: MongoMemoryServer;
  let app: INestApplication;
  let admin: string;
  let usuario: string;
  const ruta = '/estadisticas/publicaciones-por-usuario';
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } });
    vi.stubEnv('MONGODB_URI', mongo.getUri());
    vi.stubEnv('JWT_SECRET', 'clave-para-estadisticas');
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    let autorId = '';
    for (const perfil of ['administrador', 'usuario']) {
      const respuesta = await request(app.getHttpServer()).post('/autenticacion/registro').send({
        nombre: 'Ana', apellido: 'Pérez', nombreUsuario: perfil, email: `${perfil}@ejemplo.com`,
        contrasena: 'Clave1234', fechaNacimiento: '2000-01-02', biografia: 'Mi perfil', perfil,
      }).expect(201);
      const cookie = respuesta.headers['set-cookie'][0].split(';')[0];
      if (perfil === 'administrador') admin = cookie;
      else { usuario = cookie; autorId = respuesta.body.usuario.id; }
    }
    const publicaciones = app.get(getModelToken(Publicacion.name));
    for (const [fecha, eliminada] of [
      ['2026-11-09T23:59:59.999Z', false], ['2026-11-10T00:00:00.000Z', false],
      ['2026-11-10T23:59:59.999Z', true], ['2026-11-11T00:00:00.000Z', false],
    ] as const) {
      await publicaciones.create({ titulo: 'Prueba', cuerpo: 'Contenido de prueba', autorId, autorEmail: 'usuario@ejemplo.com', creadoEn: new Date(fecha), eliminada });
    }
    const comentario = (fecha: string) => ({ autor: 'usuario', autorId, texto: 'Comentario de prueba', creadoEn: new Date(fecha) });
    await publicaciones.updateOne({ creadoEn: new Date('2026-11-09T23:59:59.999Z') }, { $set: { comentarios: [
      comentario('2026-11-09T23:59:59.999Z'), comentario('2026-11-10T00:00:00.000Z'),
      comentario('2026-11-10T23:59:59.999Z'), comentario('2026-11-12T00:00:00.000Z'),
    ] } });
    await publicaciones.updateOne({ eliminada: true }, { $set: { comentarios: [comentario('2026-11-10T12:00:00.000Z')] } });
  }, 30000);
  afterAll(async () => { await app?.close(); await mongo?.stop(); vi.unstubAllEnvs(); });

  it('requiere sesión y rol administrador', async () => {
    await request(app.getHttpServer()).get(ruta).query({ desde: '2026-11-10', hasta: '2026-11-10' }).expect(401);
    await request(app.getHttpServer()).get(ruta).set('Cookie', usuario).query({ desde: '2026-11-10', hasta: '2026-11-10' }).expect(403);
  });

  it('valida fechas requeridas, formato, calendario y orden', async () => {
    for (const consulta of [
      {}, { desde: 'no-es-fecha', hasta: '2026-11-10' },
      { desde: '2026-02-31', hasta: '2026-11-10' },
      { desde: '2026-11-12', hasta: '2026-11-10' },
    ]) await request(app.getHttpServer()).get(ruta).set('Cookie', admin).query(consulta).expect(400);
  });

  it('cuenta el día completo, incluye bajas lógicas y usuarios con cero publicaciones', async () => {
    const respuesta = await request(app.getHttpServer()).get(ruta).set('Cookie', admin).query({ desde: '2026-11-10', hasta: '2026-11-10' }).expect(200);
    expect(respuesta.body).toEqual([
      { usuarioId: expect.any(String), nombreUsuario: 'administrador', cantidad: 0 },
      { usuarioId: expect.any(String), nombreUsuario: 'usuario', cantidad: 2 },
    ]);
  });

  it('devuelve ceros si no hay publicaciones en el período', async () => {
    const respuesta = await request(app.getHttpServer()).get(ruta).set('Cookie', admin).query({ desde: '2020-01-01', hasta: '2020-01-31' }).expect(200);
    expect(respuesta.body.every((fila: any) => fila.cantidad === 0)).toBe(true);
    expect(respuesta.body).toHaveLength(2);
  });

  it.each(['comentarios-por-dia', 'comentarios-por-publicacion'])('protege y valida el período de %s', async grafico => {
    const url = `/estadisticas/${grafico}`;
    await request(app.getHttpServer()).get(url).expect(401);
    await request(app.getHttpServer()).get(url).set('Cookie', usuario).expect(403);
    await request(app.getHttpServer()).get(url).set('Cookie', admin).expect(400);
    await request(app.getHttpServer()).get(url).set('Cookie', admin).query({ desde: '2026-11-12', hasta: '2026-11-10' }).expect(400);
  });

  it('cuenta comentarios por su fecha e incluye los días sin actividad', async () => {
    const respuesta = await request(app.getHttpServer()).get('/estadisticas/comentarios-por-dia').set('Cookie', admin)
      .query({ desde: '2026-11-10', hasta: '2026-11-11' }).expect(200);
    expect(respuesta.body).toEqual([{ fecha: '2026-11-10', cantidad: 3 }, { fecha: '2026-11-11', cantidad: 0 }]);
  });

  it('distribuye comentarios por publicación incluyendo publicaciones anteriores y dadas de baja', async () => {
    const respuesta = await request(app.getHttpServer()).get('/estadisticas/comentarios-por-publicacion').set('Cookie', admin)
      .query({ desde: '2026-11-10', hasta: '2026-11-10' }).expect(200);
    expect(respuesta.body.map((fila: any) => fila.cantidad)).toEqual([2, 1]);
    expect(respuesta.body.every((fila: any) => fila.publicacionId && fila.titulo)).toBe(true);
  });

  it('devuelve días en cero y distribución vacía cuando no hay comentarios', async () => {
    const consulta = { desde: '2020-01-01', hasta: '2020-01-01' };
    const dias = await request(app.getHttpServer()).get('/estadisticas/comentarios-por-dia').set('Cookie', admin).query(consulta).expect(200);
    expect(dias.body).toEqual([{ fecha: '2020-01-01', cantidad: 0 }]);
    const publicaciones = await request(app.getHttpServer()).get('/estadisticas/comentarios-por-publicacion').set('Cookie', admin).query(consulta).expect(200);
    expect(publicaciones.body).toEqual([]);
  });
});
