import { Model, Types } from 'mongoose';
import { type PublicacionDocument } from './publicacion.schema.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
export declare class ComentariosService {
    private readonly publicaciones;
    private readonly usuarios;
    constructor(publicaciones: Model<PublicacionDocument>, usuarios: UsuariosService);
    private buscar;
    listar(id: string, offset: number, limit: number): Promise<{
        comentarios: {
            _id?: Types.ObjectId;
            autorId?: string;
            autor: string;
            texto: string;
            creadoEn: Date;
            modificado?: boolean;
        }[];
        total: number;
        offset: number;
        limit: number;
    }>;
    crear(id: string, texto: string, usuarioId: string): Promise<{
        _id: Types.ObjectId;
        autorId: string;
        autor: any;
        texto: string;
        creadoEn: Date;
        modificado: boolean;
    }>;
    editar(id: string, comentarioId: string, texto: string, usuarioId: string): Promise<{
        _id: string;
        texto: string;
        modificado: boolean;
    }>;
}
