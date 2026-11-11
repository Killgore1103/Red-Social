import { PublicacionesService } from './publicaciones.service.js';
import type { UsuariosService } from '../usuarios/usuarios.service.js';

describe('Baja lógica de publicaciones', () => {
  const autor = { sub: 'autor-1', email: 'autor@ejemplo.com' };
  let documento: Record<string, any>;
  let modelo: any;
  let obtenerPorId: ReturnType<typeof vi.fn>;
  let servicio: PublicacionesService;

  beforeEach(() => {
    documento = {
      _id: 'publicacion-1', autorId: autor.sub, titulo: 'Mi publicación',
      cuerpo: 'Contenido original', comentarios: [{ autor: 'Ana', texto: 'Hola' }],
    };
    const coincide = (filtro: any) =>
      (!filtro._id || filtro._id === documento._id) &&
      !(filtro.eliminada?.$ne === true && documento.eliminada === true);
    const serializable = () => ({ ...documento, toObject: () => ({ ...documento }) });
    modelo = {
      findOne: vi.fn((filtro) => ({ exec: async () => coincide(filtro) ? serializable() : null })),
      findOneAndUpdate: vi.fn((filtro, cambios) => ({ exec: async () => {
        if (!coincide(filtro)) return null;
        Object.assign(documento, cambios.$set ?? cambios);
        return serializable();
      } })),
      find: vi.fn((filtro) => ({ sort: () => ({ skip: () => ({ limit: () => ({ lean: () => ({
        exec: async () => coincide(filtro) ? [{ ...documento }] : [],
      }) }) }) }) })),
    };
    obtenerPorId = vi.fn().mockResolvedValue({ perfil: 'usuario' });
    servicio = new PublicacionesService(modelo, { obtenerPorId, obtenerNombresUsuario: async () => new Map([['autor-1', 'ana.usuario']]) } as unknown as UsuariosService);
  });

  it('el autor da de baja una publicación antigua sin borrar su contenido ni comentarios', async () => {
    expect(await servicio.listarPublicaciones()).toHaveLength(1);
    await servicio.eliminarPublicacion(documento._id, autor);
    expect(documento).toMatchObject({ eliminada: true, cuerpo: 'Contenido original' });
    expect(documento.comentarios).toHaveLength(1);
    expect(await servicio.listarPublicaciones()).toEqual([]);
    await expect(servicio.obtenerPublicacion(documento._id)).rejects.toMatchObject({ status: 404 });
  });

  it('rechaza que otro usuario elimine la publicación', async () => {
    await expect(servicio.eliminarPublicacion(documento._id, { ...autor, sub: 'otro' }))
      .rejects.toMatchObject({ status: 403 });
    expect(modelo.findOneAndUpdate).not.toHaveBeenCalled();
    expect(await servicio.listarPublicaciones()).toHaveLength(1);
  });

  it('permite al administrador eliminar contenido ajeno consultando su perfil en el servidor', async () => {
    obtenerPorId.mockResolvedValue({ perfil: 'administrador' });
    await servicio.eliminarPublicacion(documento._id, { ...autor, sub: 'admin-1' });
    expect(obtenerPorId).toHaveBeenCalledWith('admin-1');
    expect(documento.eliminada).toBe(true);
  });

  it('no confía en un perfil de administrador enviado por el cliente', async () => {
    const impostor = { ...autor, sub: 'otro', perfil: 'administrador' };
    await expect(servicio.eliminarPublicacion(documento._id, impostor))
      .rejects.toMatchObject({ status: 403 });
  });

  it('una publicación eliminada no se puede editar, cambiar de imagen ni eliminar otra vez', async () => {
    await servicio.eliminarPublicacion(documento._id, autor);
    await expect(servicio.actualizarPublicacion(documento._id, { titulo: 'Nuevo título' }, autor))
      .rejects.toMatchObject({ status: 404 });
    await expect(servicio.actualizarImagen(documento._id, autor, '/uploads/otra.png'))
      .rejects.toMatchObject({ status: 404 });
    await expect(servicio.eliminarPublicacion(documento._id, autor))
      .rejects.toMatchObject({ status: 404 });
    expect(modelo.findOneAndUpdate).toHaveBeenCalledTimes(1);
  });

  it('devuelve 404 para una publicación inexistente', async () => {
    await expect(servicio.eliminarPublicacion('inexistente', autor))
      .rejects.toMatchObject({ status: 404 });
    expect(modelo.findOneAndUpdate).not.toHaveBeenCalled();
  });
});
