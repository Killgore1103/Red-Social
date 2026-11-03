import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import type { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import type { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';
export interface Publicacion {
    id: string;
    titulo: string;
    contenido: string;
    imagenUrl?: string;
    autorId: string;
    autorNombre: string;
    autorEmail: string;
    creadoEn: string;
    actualizadoEn: string;
}
export declare class PublicacionesService {
    private readonly publicaciones;
    listarPublicaciones(): Publicacion[];
    crearPublicacion(dto: CrearPublicacionDto, usuario: SolicitanteAutenticado): Publicacion;
    obtenerPublicacion(id: string): Publicacion;
    actualizarPublicacion(id: string, dto: EditarPublicacionDto, usuario: SolicitanteAutenticado): Publicacion;
    eliminarPublicacion(id: string, usuario: SolicitanteAutenticado): {
        mensaje: string;
        id: string;
    };
}
