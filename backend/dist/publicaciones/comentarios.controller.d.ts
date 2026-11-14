import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { ComentarioDto, ListarComentariosDto } from './dto/comentario.dto.js';
import { ComentariosService } from './comentarios.service.js';
export declare class ComentariosController {
    private readonly comentarios;
    constructor(comentarios: ComentariosService);
    listar(id: string, consulta: ListarComentariosDto): Promise<{
        comentarios: {
            _id?: import("mongoose").Types.ObjectId;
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
    crear(id: string, dto: ComentarioDto, usuario: SolicitanteAutenticado): Promise<{
        _id: import("mongoose").Types.ObjectId;
        autorId: string;
        autor: any;
        texto: string;
        creadoEn: Date;
        modificado: boolean;
    }>;
    editar(id: string, comentarioId: string, dto: ComentarioDto, usuario: SolicitanteAutenticado): Promise<{
        _id: string;
        texto: string;
        modificado: boolean;
    }>;
}
