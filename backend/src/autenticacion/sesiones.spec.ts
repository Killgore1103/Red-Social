import { Test } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Sesion, SesionSchema } from './sesion.schema.js';
import type { Request } from 'express';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { GuardiaSesion } from './guardia-sesion.js';
import { SesionesService } from './sesiones.service.js';

describe('Autenticación con sesión de servidor', () => {
  let app: INestApplication;
  let mongo: MongoMemoryServer;

  beforeAll(async () => { mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } }); }, 30000);
  afterAll(async () => { await mongo?.stop(); });
  const usuario = { id: 'usuario-1', email: 'usuario@ejemplo.com' };

  beforeEach(async () => {
    const modulo = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(mongo.getUri()), MongooseModule.forFeature([{ name: Sesion.name, schema: SesionSchema }])],
      controllers: [AutenticacionController],
      providers: [
        SesionesService,
        GuardiaSesion,
        {
          provide: AutenticacionService,
          useValue: {
            registrar: async () => ({ mensaje: 'Registro correcto.', usuario }),
            iniciarSesion: async () => ({ mensaje: 'Login correcto.', usuario }),
            obtenerPerfil: async (id: string) => ({ ...usuario, id }),
          },
        },
      ],
    }).compile();
    app = modulo.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  it.each(['registro', 'iniciar-sesion'])('%s permite acceder con cookie sin devolver credenciales en el cuerpo', async (ruta) => {
    const agente = request.agent(app.getHttpServer());
    const respuesta = await agente.post(`/autenticacion/${ruta}`).send({}).expect(201);
    expect(Object.keys(respuesta.body).sort()).toEqual(['mensaje', 'usuario']);
    expect(respuesta.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(respuesta.headers['set-cookie'][0]).toContain('SameSite=Lax');
    await agente.get('/autenticacion/mi-perfil').expect(200).expect(usuario);
  });

  it('rechaza peticiones sin sesión o con una cookie inventada', async () => {
    await request(app.getHttpServer()).get('/autenticacion/mi-perfil').expect(401);
    await request(app.getHttpServer()).get('/autenticacion/mi-perfil')
      .set('Cookie', 'sesionRedSocial=inventada').expect(401);
  });

  it('invalida la sesión anterior al volver a ingresar', async () => {
    const agente = request.agent(app.getHttpServer());
    const primera = await agente.post('/autenticacion/iniciar-sesion').send({}).expect(201);
    const anterior = primera.headers['set-cookie'][0].split(';')[0];
    await agente.post('/autenticacion/iniciar-sesion').send({}).expect(201);
    await request(app.getHttpServer()).get('/autenticacion/mi-perfil')
      .set('Cookie', anterior).expect(401);
    await agente.get('/autenticacion/mi-perfil').expect(200);
  });

  it('rechaza una sesión vencida aunque el cliente siga enviando la cookie', async () => {
    const respuesta = await request(app.getHttpServer())
      .post('/autenticacion/iniciar-sesion').send({}).expect(201);
    const cookie = respuesta.headers['set-cookie'][0].split(';')[0];
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 60 * 60 * 1000 + 1);
    await request(app.getHttpServer()).get('/autenticacion/mi-perfil')
      .set('Cookie', cookie).expect(401);
  });
  it('conserva la sesión al crear otra instancia del servicio', async () => {
    const respuesta = await request(app.getHttpServer()).post('/autenticacion/iniciar-sesion').send({}).expect(201);
    const cookie = respuesta.headers['set-cookie'][0].split(';')[0];
    const nuevoServicio = new SesionesService(app.get(getModelToken(Sesion.name)));
    expect(await nuevoServicio.obtenerUsuario({ headers: { cookie } } as Request)).toEqual({ sub: usuario.id, email: usuario.email });
  });

});
