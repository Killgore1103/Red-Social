import { Test } from '@nestjs/testing';
import { JwtModule, JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { GuardiaSesion } from './guardia-sesion.js';
import { SesionesService } from './sesiones.service.js';

describe('Autenticaci?n JWT del sprint 3', () => {
  let app: INestApplication;
  let jwt: JwtService;
  const usuario = { id: 'usuario-1', email: 'usuario@ejemplo.com', perfil: 'administrador' };
  const identidad = { sub: usuario.id, email: usuario.email, perfil: usuario.perfil };

  beforeEach(async () => {
    const modulo = await Test.createTestingModule({
      imports: [JwtModule.register({ secret: 'secreto-solo-para-pruebas', signOptions: { expiresIn: '15m', algorithm: 'HS256' }, verifyOptions: { algorithms: ['HS256'] } })],
      controllers: [AutenticacionController],
      providers: [SesionesService, GuardiaSesion, {
        provide: AutenticacionService,
        useValue: {
          registrar: async () => ({ mensaje: 'Registro correcto.', usuario }),
          iniciarSesion: async () => ({ mensaje: 'Login correcto.', usuario }),
          obtenerPerfil: async () => usuario,
          validarUsuarioHabilitado: async () => {},
        },
      }],
    }).compile();
    app = modulo.createNestApplication();
    Object.defineProperty(modulo.get(SesionesService), 'duracion', { value: 15 * 60 * 1000 });
    jwt = modulo.get(JwtService);
    await app.init();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  function cookie(token: string) { return `sesionRedSocial=${token}`; }

  it('usa la misma duración para JWT y cookie y rechaza el token al cumplirse un minuto', async () => {
    Object.defineProperty(app.get(SesionesService), 'duracion', { value: 60 * 1000 });
    const respuesta = await request(app.getHttpServer()).post('/autenticacion/iniciar-sesion').send({}).expect(201);
    const encabezado = respuesta.headers['set-cookie'][0];
    expect(encabezado).toContain('Max-Age=60');
    const token = encabezado.split(';')[0].split('=')[1];
    const payload = jwt.verify(token);
    expect(payload.exp - payload.iat).toBe(60);
    expect(respuesta.body.venceEn).toBe(payload.exp * 1000);
    vi.spyOn(Date, 'now').mockReturnValue((payload.exp - 1) * 1000);
    await request(app.getHttpServer()).post('/autenticacion/autorizar').set('Cookie', cookie(token)).expect(200);
    vi.mocked(Date.now).mockReturnValue(payload.exp * 1000);
    await request(app.getHttpServer()).post('/autenticacion/autorizar').set('Cookie', cookie(token)).expect(401);
    await request(app.getHttpServer()).post('/autenticacion/refrescar').set('Cookie', cookie(token)).expect(401);
  });

  it.each(['registro', 'iniciar-sesion'])('%s env?a un JWT de 15 minutos con identidad y rol en cookie HttpOnly', async (ruta) => {
    const agente = request.agent(app.getHttpServer());
    const respuesta = await agente.post(`/autenticacion/${ruta}`).send({}).expect(201);
    expect(Object.keys(respuesta.body).sort()).toEqual(['mensaje', 'usuario', 'venceEn']);
    const encabezado = respuesta.headers['set-cookie'][0];
    expect(encabezado).toContain('HttpOnly');
    expect(encabezado).toContain('SameSite=Lax');
    expect(encabezado).toContain('Max-Age=900');
    const token = encabezado.split(';')[0].split('=')[1];
    const payload = jwt.verify(token);
    expect(payload).toMatchObject(identidad);
    expect(payload.exp - payload.iat).toBe(900);
    expect(payload).not.toHaveProperty('contrasena');
    const autorizacion = await agente.post('/autenticacion/autorizar').expect(200);
    expect(autorizacion.body).toMatchObject(usuario);
    expect(autorizacion.body.venceEn).toBe(payload.exp * 1000);
    expect(respuesta.body.venceEn).toBe(payload.exp * 1000);
    const perfil = await agente.get('/autenticacion/mi-perfil').expect(200);
    expect(perfil.body).toMatchObject(usuario);
  });

  it.each(['autorizar', 'refrescar'])('%s rechaza cookies ausentes, inventadas, vencidas y de otra firma', async (ruta) => {
    await request(app.getHttpServer()).post(`/autenticacion/${ruta}`).expect(401);
    const tokens = [
      'inventado',
      jwt.sign(identidad, { expiresIn: -1 }),
      new JwtService({ secret: 'otro-secreto' }).sign(identidad),
    ];
    for (const token of tokens) {
      await request(app.getHttpServer()).post(`/autenticacion/${ruta}`).set('Cookie', cookie(token)).expect(401);
    }
  });

  it('refresca un JWT vigente con la misma identidad y 15 minutos nuevos', async () => {
    const token = jwt.sign(identidad);
    const original = jwt.verify(token);
    vi.spyOn(Date, 'now').mockReturnValue((original.iat + 600) * 1000);
    const respuesta = await request(app.getHttpServer()).post('/autenticacion/refrescar')
      .set('Cookie', cookie(token)).expect(200);
    const nuevo = respuesta.headers['set-cookie'][0].split(';')[0].split('=')[1];
    const payload = jwt.verify(nuevo);
    expect(payload).toMatchObject(identidad);
    expect(payload.exp - payload.iat).toBe(900);
    expect(payload.exp - original.exp).toBe(600);
    expect(respuesta.body.venceEn).toBe(payload.exp * 1000);
    await request(app.getHttpServer()).post('/autenticacion/autorizar').set('Cookie', cookie(nuevo)).expect(200);
  });

  it('otra instancia puede validar el token con la misma clave sin consultar sesiones en MongoDB', async () => {
    const servicio = new SesionesService(jwt);
    expect(await servicio.obtenerUsuario({ headers: { cookie: cookie(jwt.sign(identidad)) } } as Request))
      .toMatchObject(identidad);
  });

  it('cierra la sesión del navegador borrando la cookie y rechaza su siguiente autorización', async () => {
    const agente = request.agent(app.getHttpServer());
    await agente.post('/autenticacion/iniciar-sesion').send({}).expect(201);
    await agente.post('/autenticacion/autorizar').expect(200);
    const cierre = await agente.post('/autenticacion/cerrar-sesion').expect(200);
    expect(cierre.headers['set-cookie'][0]).toContain('sesionRedSocial=;');
    expect(cierre.headers['set-cookie'][0]).toContain('Expires=Thu, 01 Jan 1970');
    await agente.post('/autenticacion/autorizar').expect(401);
  });
});
