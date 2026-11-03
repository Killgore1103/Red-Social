import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';
import { PublicacionesService } from './publicaciones.service.js';
export declare class PublicacionesController {
    private readonly publicacionesService;
    constructor(publicacionesService: PublicacionesService);
    listar(): import("./publicaciones.service.js").Publicacion[];
    obtenerUna(id: string): import("./publicaciones.service.js").Publicacion;
    crear(dto: CrearPublicacionDto, usuario: SolicitanteAutenticado): import("./publicaciones.service.js").Publicacion;
    actualizar(id: string, dto: EditarPublicacionDto, usuario: SolicitanteAutenticado): import("./publicaciones.service.js").Publicacion;
    eliminar(id: string, usuario: SolicitanteAutenticado): {
        mensaje: string;
        id: string;
    };
}
