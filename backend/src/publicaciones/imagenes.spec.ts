import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { getModelToken, MongooseModule } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Imagen, ImagenesModule } from '../imagenes/imagenes.module.js';
import { v2 as cloudinary } from 'cloudinary';
import { PublicacionesController } from './publicaciones.controller.js';
import { PublicacionesService } from './publicaciones.service.js';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';

vi.mock('cloudinary', () => ({ v2: { config: vi.fn(), uploader: { upload_stream: vi.fn(), destroy: vi.fn() } } }));

describe('Carga de imágenes en publicaciones', () => {
  let app: INestApplication;
  let crear: ReturnType<typeof vi.fn>;
  let mongo: MongoMemoryServer;
  beforeAll(async () => { mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } }); }, 30000);
  afterAll(async () => { await mongo?.stop(); });
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf1sAAAAASUVORK5CYII=', 'base64');

  beforeEach(async () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', 'pruebas');
    vi.stubEnv('CLOUDINARY_API_KEY', 'clave-prueba');
    vi.stubEnv('CLOUDINARY_API_SECRET', 'secreto-prueba');
    vi.mocked(cloudinary.uploader.upload_stream).mockImplementation(((_opciones: unknown, callback: any) => ({
      end: vi.fn(() => callback(undefined, { public_id: 'red-social/foto', secure_url: 'https://res.cloudinary.com/pruebas/image/upload/foto.png' })),
    })) as any);
    vi.mocked(cloudinary.uploader.destroy).mockResolvedValue({ result: 'ok' });
    crear = vi.fn(async (_dto, _usuario, imagenUrl) => {
      return { id: 'publicacion-1', imagenUrl: imagenUrl ?? null };
    });
    const modulo = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(mongo.getUri()), ImagenesModule],
      controllers: [PublicacionesController],
      providers: [{ provide: PublicacionesService, useValue: { crearPublicacion: crear } }],
    }).overrideGuard(GuardiaSesion).useValue({
      canActivate: (contexto: any) => {
        contexto.switchToHttp().getRequest().usuario = { sub: 'autor', email: 'ana@ejemplo.com' };
        return true;
      },
    }).compile();
    app = modulo.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  const publicar = (app: INestApplication) => request(app.getHttpServer()).post('/publicaciones')
    .field('titulo', 'Una imagen').field('contenido', 'Contenido de prueba');

  it('guarda el archivo y entrega su ruta junto con el texto al servicio', async () => {
    const respuesta = await publicar(app).attach('imagen', png, { filename: 'foto.png', contentType: 'image/png' }).expect(201);
    expect(respuesta.body.imagenUrl).toBe('https://res.cloudinary.com/pruebas/image/upload/foto.png');
    expect(cloudinary.uploader.upload_stream).toHaveBeenCalledWith(
      { folder: 'red-social', resource_type: 'image' }, expect.any(Function),
    );
    expect(crear).toHaveBeenCalledWith(
      expect.objectContaining({ titulo: 'Una imagen', contenido: 'Contenido de prueba' }),
      { sub: 'autor', email: 'ana@ejemplo.com' }, respuesta.body.imagenUrl,
    );
  });

  it('permite seguir creando publicaciones sin imagen', async () => {
    await request(app.getHttpServer()).post('/publicaciones')
      .send({ titulo: 'Sin imagen', contenido: 'Contenido de prueba' }).expect(201);
    expect(crear).toHaveBeenCalledWith(expect.anything(), expect.anything(), undefined);
  });

  it('devuelve 400 sin llamar al guardado cuando falta el mensaje', async () => {
    const respuesta = await request(app.getHttpServer()).post('/publicaciones').send({ titulo: 'Sin mensaje' }).expect(400);
    expect(respuesta.body.message).toContain('El contenido es obligatorio.');
    expect(crear).not.toHaveBeenCalled();
  });

  it('rechaza una subida sin archivo con 400', async () => {
    await request(app.getHttpServer()).post('/publicaciones/publicacion-1/imagen').expect(400);
  });

  it('rechaza un archivo de tipo no permitido', async () => {
    await publicar(app).attach('imagen', Buffer.from('texto'), { filename: 'archivo.txt', contentType: 'text/plain' }).expect(400);
    expect(crear).not.toHaveBeenCalled();
  });

  it('rechaza archivos mayores a 3 MB', async () => {
    await publicar(app).attach('imagen', Buffer.alloc(3 * 1024 * 1024 + 1), { filename: 'grande.png', contentType: 'image/png' }).expect(413);
    expect(crear).not.toHaveBeenCalled();
  });

  it('rechaza texto que declara ser una imagen', async () => {
    await publicar(app).attach('imagen', Buffer.from('no soy una imagen'), { filename: 'falsa.png', contentType: 'image/png' }).expect(400);
    expect(crear).not.toHaveBeenCalled();
  });

  it('elimina el archivo subido si el guardado de la publicación falla', async () => {
    crear.mockImplementationOnce(async (_dto, _usuario, imagenUrl) => {
      throw new Error('Guardado rechazado');
    });
    // Avoid logging the expected exception from this error-path test.
    app.useLogger(false);
    await publicar(app).attach('imagen', png, { filename: 'foto.png', contentType: 'image/png' }).expect(500);
    expect(cloudinary.uploader.destroy).toHaveBeenCalledWith('red-social/foto');
  });

  it('responde 503 si faltan las credenciales de Cloudinary', async () => {
    vi.stubEnv('CLOUDINARY_API_SECRET', '');
    await publicar(app).attach('imagen', png, { filename: 'foto.png', contentType: 'image/png' }).expect(503);
    expect(crear).not.toHaveBeenCalled();
    expect(cloudinary.uploader.upload_stream).not.toHaveBeenCalled();
  });

  it('responde 503 si Cloudinary rechaza la subida', async () => {
    vi.mocked(cloudinary.uploader.upload_stream).mockImplementation(((_opciones: unknown, callback: any) => ({
      end: vi.fn(() => callback(new Error('Subida rechazada'))),
    })) as any);
    await publicar(app).attach('imagen', png, { filename: 'foto.png', contentType: 'image/png' }).expect(503);
    expect(crear).not.toHaveBeenCalled();
  });

  it('sigue sirviendo las imágenes anteriores guardadas en MongoDB', async () => {
    await app.get(getModelToken(Imagen.name)).create({ nombre: 'anterior.png', tipo: 'image/png', datos: png });
    const respuesta = await request(app.getHttpServer()).get('/uploads/anterior.png').expect('Content-Type', 'image/png').expect(200);
    expect(Buffer.from(respuesta.body).equals(png)).toBe(true);
  });
});
