import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';
import { PublicacionesService } from './publicaciones.service.js';
export declare class PublicacionesController {
    private readonly publicacionesService;
    constructor(publicacionesService: PublicacionesService);
    listar(): Promise<{
        id: any;
        titulo: any;
        contenido: any;
        imagenUrl: any;
        autorId: any;
        autorNombre: any;
        autorEmail: any;
        creadoEn: any;
        actualizadoEn: any;
    }[]>;
    obtenerUna(id: string): Promise<{
        id: any;
        titulo: any;
        contenido: any;
        imagenUrl: any;
        autorId: any;
        autorNombre: any;
        autorEmail: any;
        creadoEn: any;
        actualizadoEn: any;
    }>;
    crear(dto: CrearPublicacionDto, usuario: SolicitanteAutenticado): Promise<{
        id: any;
        titulo: any;
        contenido: any;
        imagenUrl: any;
        autorId: any;
        autorNombre: any;
        autorEmail: any;
        creadoEn: any;
        actualizadoEn: any;
    }>;
    subirImagen(id: string, usuario: SolicitanteAutenticado, archivo: Express.Multer.File): Promise<{
        id: any;
        titulo: any;
        contenido: any;
        imagenUrl: any;
        autorId: any;
        autorNombre: any;
        autorEmail: any;
        creadoEn: any;
        actualizadoEn: any;
    }>;
    actualizar(id: string, dto: EditarPublicacionDto, usuario: SolicitanteAutenticado): Promise<{
        id: any;
        titulo: any;
        contenido: any;
        imagenUrl: any;
        autorId: any;
        autorNombre: any;
        autorEmail: any;
        creadoEn: any;
        actualizadoEn: any;
    }>;
    eliminar(id: string, usuario: SolicitanteAutenticado): Promise<{
        mensaje: string;
        id: string;
    }>;
}
