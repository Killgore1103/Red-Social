import { createConnection, type Connection, type Model } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { PublicacionSchema } from './publicacion.schema.js';
import { PublicacionesService } from './publicaciones.service.js';

describe('Likes persistidos en MongoDB', () => {
  let mongo: MongoMemoryServer;
  let conexion: Connection;
  let modelo: Model<any>;
  let servicio: PublicacionesService;
  let id: string;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } });
    conexion = await createConnection(mongo.getUri()).asPromise();
    modelo = conexion.model('PublicacionLikePrueba', PublicacionSchema);
    servicio = new PublicacionesService(modelo as any, {} as any);
  }, 30000);

  afterAll(async () => {
    await conexion?.close();
    await mongo?.stop();
  });

  beforeEach(async () => {
    await modelo.deleteMany({});
    const documento = await modelo.create({
      titulo: 'Publicación', cuerpo: 'Contenido de prueba',
      autorId: 'autor', autorNombre: 'Ana', autorEmail: 'ana@ejemplo.com',
    });
    id = documento.id;
  });

  it('guarda el like y devuelve el estado correspondiente a cada usuario al consultar de nuevo', async () => {
    expect(await servicio.cambiarLike(id, 'ana', true)).toMatchObject({ cantidadLikes: 1, meGusta: true });
    expect(await servicio.obtenerPublicacion(id, 'ana')).toMatchObject({ cantidadLikes: 1, meGusta: true });
    expect(await servicio.obtenerPublicacion(id, 'otro')).toMatchObject({ cantidadLikes: 1, meGusta: false });
    expect((await servicio.listarPublicaciones('ana'))[0].meGusta).toBe(true);
    expect((await modelo.findById(id)).likes).toEqual(['ana']);
  });

  it('impide duplicados incluso con solicitudes simultáneas', async () => {
    const resultados = await Promise.allSettled([
      servicio.cambiarLike(id, 'ana', true), servicio.cambiarLike(id, 'ana', true),
    ]);
    expect(resultados.filter((resultado) => resultado.status === 'fulfilled')).toHaveLength(1);
    expect(resultados.find((resultado) => resultado.status === 'rejected')).toMatchObject({
      reason: { status: 409 },
    });
    expect((await modelo.findById(id)).cantidadLikes).toBe(1);
  });

  it('cuenta likes de usuarios distintos sin perder actualizaciones concurrentes', async () => {
    await Promise.all(['ana', 'pedro', 'maria'].map((usuario) => servicio.cambiarLike(id, usuario, true)));
    expect((await modelo.findById(id)).cantidadLikes).toBe(3);
  });

  it('solo quita el like del solicitante y no permite quitarlo dos veces', async () => {
    await servicio.cambiarLike(id, 'ana', true);
    await servicio.cambiarLike(id, 'pedro', true);
    expect(await servicio.cambiarLike(id, 'ana', false)).toMatchObject({ cantidadLikes: 1, meGusta: false });
    await expect(servicio.cambiarLike(id, 'ana', false)).rejects.toMatchObject({ status: 409 });
    expect(await servicio.obtenerPublicacion(id, 'pedro')).toMatchObject({ cantidadLikes: 1, meGusta: true });
  });

  it('no permite reaccionar a publicaciones eliminadas', async () => {
    await modelo.updateOne({ _id: id }, { eliminada: true });
    await expect(servicio.cambiarLike(id, 'ana', true)).rejects.toMatchObject({ status: 404 });
    await expect(servicio.cambiarLike(id, 'ana', false)).rejects.toMatchObject({ status: 404 });
  });

  it('admite publicaciones antiguas que no tienen el array de likes', async () => {
    await modelo.collection.updateOne({ _id: (await modelo.findById(id))._id }, { $unset: { likes: '' } });
    expect(await servicio.cambiarLike(id, 'ana', true)).toMatchObject({ cantidadLikes: 1, meGusta: true });
  });

  it('ordena por fecha por defecto y por likes con desempate por fecha', async () => {
    await modelo.deleteMany({});
    const base = { cuerpo: 'Contenido de prueba', autorId: 'autor', autorNombre: 'Ana', autorEmail: 'ana@ejemplo.com' };
    await modelo.create([
      { ...base, titulo: 'Antigua popular', cantidadLikes: 5, creadoEn: new Date('2026-01-01') },
      { ...base, titulo: 'Reciente popular', cantidadLikes: 5, creadoEn: new Date('2026-02-01') },
      { ...base, titulo: 'Última sin likes', cantidadLikes: 0, creadoEn: new Date('2026-03-01') },
      { ...base, titulo: 'Eliminada', cantidadLikes: 100, creadoEn: new Date('2026-04-01'), eliminada: true },
    ]);
    const titulos = (publicaciones: Array<{ titulo: string }>) => publicaciones.map((p) => p.titulo);
    expect(titulos(await servicio.listarPublicaciones('ana'))).toEqual([
      'Última sin likes', 'Reciente popular', 'Antigua popular',
    ]);
    expect(titulos(await servicio.listarPublicaciones('ana', 'likes'))).toEqual([
      'Reciente popular', 'Antigua popular', 'Última sin likes',
    ]);
  });

  it('desempata por ID cuando coinciden fecha y likes', async () => {
    const original = await modelo.findById(id);
    const otra = await modelo.create({
      titulo: 'Misma fecha', cuerpo: 'Contenido', autorId: 'autor', autorNombre: 'Ana',
      autorEmail: 'ana@ejemplo.com', creadoEn: original.creadoEn,
    });
    for (const orden of ['fecha', 'likes'] as const) {
      expect((await servicio.listarPublicaciones('ana', orden)).map((p) => p.id)).toEqual([otra.id, id]);
    }
  });
});
