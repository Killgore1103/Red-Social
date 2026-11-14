import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ImagenesModule, ImagenesService } from '../imagenes/imagenes.module.js';
import { basename } from 'node:path';
import { PublicacionesController } from './publicaciones.controller.js';
import { PublicacionesService } from './publicaciones.service.js';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';

describe('Carga de imágenes en publicaciones', () => {
  let app: INestApplication;
  let crear: ReturnType<typeof vi.fn>;
  const archivos: string[] = [];
  let mongo: MongoMemoryServer;
  let imagenes: ImagenesService;
  beforeAll(async () => { mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } }); }, 30000);
  afterAll(async () => { await mongo?.stop(); });
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf1sAAAAASUVORK5CYII=', 'base64');

  beforeEach(async () => {
    crear = vi.fn(async (_dto, _usuario, imagenUrl) => {
      if (imagenUrl) archivos.push(basename(imagenUrl));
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
    imagenes = app.get(ImagenesService);
  });

  afterEach(async () => {
    await app.close();
    archivos.splice(0);
  });

  const publicar = (app: INestApplication) => request(app.getHttpServer()).post('/publicaciones')
    .field('titulo', 'Una imagen').field('contenido', 'Contenido de prueba');

  it('guarda el archivo y entrega su ruta junto con el texto al servicio', async () => {
    const respuesta = await publicar(app).attach('imagen', png, { filename: 'foto.png', contentType: 'image/png' }).expect(201);
    expect(respuesta.body.imagenUrl).toMatch(/^\/uploads\/.+\.png$/);
    expect(Buffer.from((await imagenes.obtener(archivos[0])).datos).equals(png)).toBe(true);
    await request(app.getHttpServer()).get(respuesta.body.imagenUrl).expect('Content-Type', 'image/png').expect(200);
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
      archivos.push(basename(imagenUrl));
      throw new Error('Guardado rechazado');
    });
    // Avoid logging the expected exception from this error-path test.
    app.useLogger(false);
    await publicar(app).attach('imagen', png, { filename: 'foto.png', contentType: 'image/png' }).expect(500);
    await expect(imagenes.obtener(archivos[0])).rejects.toMatchObject({ status: 404 });
  });
});
