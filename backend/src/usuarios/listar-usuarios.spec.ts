import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { AppModule } from '../app.module.js';
import { v2 as cloudinary } from 'cloudinary';

vi.mock('cloudinary', () => ({ v2: { config: vi.fn(), uploader: { upload_stream: vi.fn(), destroy: vi.fn() } } }));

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
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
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

  const nuevosDatos = { nombre: 'Luis', apellido: 'Pérez', fechaNacimiento: '2000-01-02', biografia: 'Usuario nuevo', contrasena: 'Clave1234' };

  it('solo permite crear cuentas con sesión de administrador y valida los datos', async () => {
    await request(app.getHttpServer()).post('/usuarios').send({}).expect(401);
    await request(app.getHttpServer()).post('/usuarios').set('Cookie', cookieUsuario).send({}).expect(403);
    await request(app.getHttpServer()).post('/usuarios').set('Cookie', cookieAdmin).send({}).expect(400);
    await request(app.getHttpServer()).post('/usuarios').set('Cookie', cookieAdmin)
      .send({ ...nuevosDatos, nombreUsuario: 'nuevo', email: 'nuevo@ejemplo.com', perfil: 'inventado' }).expect(400);
  });

  it.each(['usuario', 'administrador'])('crea una cuenta de rol %s conservando la sesión original', async perfil => {
    const datos = { ...nuevosDatos, nombreUsuario: `nuevo-${perfil}`, email: `nuevo-${perfil}@ejemplo.com`, perfil };
    const respuesta = await request(app.getHttpServer()).post('/usuarios').set('Cookie', cookieAdmin).send(datos).expect(201);
    expect(respuesta.headers['set-cookie']).toBeUndefined();
    expect(respuesta.body.usuario.perfil).toBe(perfil);
    expect(respuesta.body.usuario).not.toHaveProperty('contrasena');
    const autorizacion = await request(app.getHttpServer()).post('/autenticacion/autorizar').set('Cookie', cookieAdmin).expect(200);
    expect(autorizacion.body.nombreUsuario).toBe('administrador');
    const login = await request(app.getHttpServer()).post('/autenticacion/iniciar-sesion').send({ nombreUsuario: datos.nombreUsuario, contrasena: datos.contrasena }).expect(201);
    expect(login.body.usuario.nombreUsuario).toBe(datos.nombreUsuario);
    await request(app.getHttpServer()).post('/usuarios').set('Cookie', cookieAdmin).send(datos).expect(409);
  });

  it('recibe foto y datos en una petición y guarda la URL de Cloudinary en el nuevo usuario', async () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', 'pruebas');
    vi.stubEnv('CLOUDINARY_API_KEY', 'clave');
    vi.stubEnv('CLOUDINARY_API_SECRET', 'secreto');
    vi.mocked(cloudinary.uploader.upload_stream).mockImplementation(((_opciones: unknown, callback: any) => ({
      end: () => callback(undefined, { public_id: 'red-social/nuevo', secure_url: 'https://res.cloudinary.com/pruebas/nuevo.png' }),
    })) as any);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf1sAAAAASUVORK5CYII=', 'base64');
    let peticion = request(app.getHttpServer()).post('/usuarios').set('Cookie', cookieAdmin);
    for (const [campo, valor] of Object.entries({ ...nuevosDatos, nombreUsuario: 'con-foto', email: 'foto@ejemplo.com', perfil: 'usuario' })) peticion = peticion.field(campo, valor);
    const respuesta = await peticion.attach('imagen', png, { filename: 'foto.png', contentType: 'image/png' }).expect(201);
    expect(respuesta.body.usuario.imagenPerfil).toBe('https://res.cloudinary.com/pruebas/nuevo.png');
    expect(respuesta.headers['set-cookie']).toBeUndefined();
  });

  it('protege las altas y bajas lógicas y valida el ID', async () => {
    for (const habilitar of [false, true]) {
      const ruta = habilitar ? '/usuarios/no-valido/habilitar' : '/usuarios/no-valido';
      const peticion = () => habilitar ? request(app.getHttpServer()).post(ruta) : request(app.getHttpServer()).delete(ruta);
      await peticion().expect(401);
      await peticion().set('Cookie', cookieUsuario).expect(403);
      await peticion().set('Cookie', cookieAdmin).expect(400);
    }
    await request(app.getHttpServer()).delete('/usuarios/000000000000000000000000').set('Cookie', cookieAdmin).expect(404);
  });

  it('deshabilita sin borrar datos, bloquea login y JWT existentes y permite rehabilitar', async () => {
    const perfil = await request(app.getHttpServer()).get('/usuarios/mi-perfil').set('Cookie', cookieUsuario).expect(200);
    const id = perfil.body.id;
    const baja = await request(app.getHttpServer()).delete(`/usuarios/${id}`).set('Cookie', cookieAdmin).expect(200);
    expect(baja.body).toMatchObject({ id, habilitado: false, nombreUsuario: 'usuario' });
    expect(baja.body).not.toHaveProperty('contrasena');
    const login = await request(app.getHttpServer()).post('/autenticacion/iniciar-sesion')
      .send({ nombreUsuario: 'usuario', contrasena: 'Clave1234' }).expect(403);
    expect(login.body.message).toContain('deshabilitada');
    await request(app.getHttpServer()).get('/publicaciones').set('Cookie', cookieUsuario).expect(401);
    await request(app.getHttpServer()).post('/autenticacion/refrescar').set('Cookie', cookieUsuario).expect(401);
    await request(app.getHttpServer()).post('/autenticacion/autorizar').set('Cookie', cookieUsuario).expect(401);
    const listado = await request(app.getHttpServer()).get('/usuarios').set('Cookie', cookieAdmin).expect(200);
    expect(listado.body.find((usuario: any) => usuario.id === id).habilitado).toBe(false);
    const alta = await request(app.getHttpServer()).post(`/usuarios/${id}/habilitar`).set('Cookie', cookieAdmin).expect(200);
    expect(alta.body).toMatchObject({ id, habilitado: true, nombreUsuario: 'usuario' });
    await request(app.getHttpServer()).post('/autenticacion/iniciar-sesion')
      .send({ nombreUsuario: 'usuario', contrasena: 'Clave1234' }).expect(201);
  });
});
