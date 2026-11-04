import { Model } from 'mongoose';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import type { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import type { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';
import { PublicacionDocument } from './publicacion.schema.js';
export declare class PublicacionesService {
    private readonly publicacionModel;
    constructor(publicacionModel: Model<PublicacionDocument>);
    private serializarPublicacion;
    listarPublicaciones(): Promise<{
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
    crearPublicacion(dto: CrearPublicacionDto, usuario: SolicitanteAutenticado): Promise<{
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
    obtenerPublicacion(id: string): Promise<{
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
    actualizarPublicacion(id: string, dto: EditarPublicacionDto, usuario: SolicitanteAutenticado): Promise<{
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
    eliminarPublicacion(id: string, usuario: SolicitanteAutenticado): Promise<{
        mensaje: string;
        id: string;
    }>;
    actualizarImagen(id: string, usuario: SolicitanteAutenticado, imagenUrl: string): Promise<{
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
}
