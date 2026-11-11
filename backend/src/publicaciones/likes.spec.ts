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
    servicio = new PublicacionesService(modelo as any, { obtenerNombresUsuario: async () => new Map([['autor', 'ana.usuario'], ['ana', 'ana.usuario']]) } as any);
  }, 30000);

  afterAll(async () => {
    await conexion?.close();
    await mongo?.stop();
  });

  beforeEach(async () => {
    await modelo.deleteMany({});
    const documento = await modelo.create({
      titulo: 'Publicación', cuerpo: 'Contenido de prueba',
      autorId: 'autor', autorEmail: 'ana@ejemplo.com',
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

  it('devuelve el nombre de usuario del autor y no guarda autorNombre al crear', async () => {
    const creada = await servicio.crearPublicacion(
      { titulo: 'Nueva publicación', contenido: 'Contenido de prueba' },
      { sub: 'ana', email: 'correo.distinto@ejemplo.com' },
    );
    expect(creada.autor).toBe('ana.usuario');
    expect(creada).not.toHaveProperty('autorNombre');
    expect(await modelo.findById(creada.id).lean()).not.toHaveProperty('autorNombre');
  });

  it('persiste la ruta de la imagen recibida con una publicación nueva', async () => {
    const creada = await servicio.crearPublicacion(
      { titulo: 'Con foto', contenido: 'Contenido con imagen' },
      { sub: 'ana', email: 'ana@ejemplo.com' }, '/uploads/foto.png',
    );
    const guardada = await modelo.findById(creada.id);
    expect(guardada.imagenUrl).toBe('/uploads/foto.png');
    expect(guardada.cuerpo).toBe('Contenido con imagen');
    expect(guardada.autorId).toBe('ana');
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
    const base = { cuerpo: 'Contenido de prueba', autorId: 'autor', autorEmail: 'ana@ejemplo.com' };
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
      titulo: 'Misma fecha', cuerpo: 'Contenido', autorId: 'autor',
      autorEmail: 'ana@ejemplo.com', creadoEn: original.creadoEn,
    });
    for (const orden of ['fecha', 'likes'] as const) {
      expect((await servicio.listarPublicaciones('ana', orden)).map((p) => p.id)).toEqual([otra.id, id]);
    }
  });

  it('limita los resultados por defecto y pagina después de ordenar sin repetir publicaciones', async () => {
    await modelo.deleteMany({});
    await modelo.create(Array.from({ length: 23 }, (_, indice) => ({
      titulo: `Publicación ${indice}`, cuerpo: 'Contenido de prueba',
      autorId: 'autor', autorEmail: 'ana@ejemplo.com',
      cantidadLikes: indice, creadoEn: new Date(2026, 0, indice + 1),
    })));
    expect(await servicio.contarPublicaciones()).toBe(23);
    expect(await servicio.listarPublicaciones('ana')).toHaveLength(10);
    for (const orden of ['fecha', 'likes'] as const) {
      const paginas = await Promise.all([0, 10, 20].map((offset) =>
        servicio.listarPublicaciones('ana', orden, { offset, limit: 10 })));
      expect(paginas.map((pagina) => pagina.length)).toEqual([10, 10, 3]);
      expect(new Set(paginas.flat().map((publicacion) => publicacion.id)).size).toBe(23);
      expect(paginas[0][0].titulo).toBe('Publicación 22');
      expect(paginas[2][2].titulo).toBe('Publicación 0');
    }
    expect(await servicio.listarPublicaciones('ana', 'fecha', { offset: 30 })).toEqual([]);
  });

  it('filtra por autor antes de limitar las últimas tres y excluye las eliminadas del total', async () => {
    await modelo.deleteMany({});
    await modelo.create(Array.from({ length: 12 }, (_, indice) => ({
      titulo: `Publicación ${indice}`, cuerpo: 'Contenido',
      autorId: indice % 2 === 0 ? 'propio' : 'ajeno', autorEmail: 'ana@ejemplo.com',
      creadoEn: new Date(2026, 0, indice + 1), eliminada: indice === 10,
    })));
    expect(await servicio.contarPublicaciones('propio')).toBe(5);
    expect(await servicio.contarPublicaciones()).toBe(11);
    const propias = await servicio.listarPublicaciones('propio', 'fecha', { autorId: 'propio', limit: 3 });
    expect(propias.map((p) => p.titulo)).toEqual(['Publicación 8', 'Publicación 6', 'Publicación 4']);
    expect(propias.every((p) => p.autorId === 'propio')).toBe(true);
    expect(await servicio.contarPublicaciones('sin-publicaciones')).toBe(0);
  });
});
