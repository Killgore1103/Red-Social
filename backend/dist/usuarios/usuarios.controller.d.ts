import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { UsuariosService } from './usuarios.service.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
import { SesionesService } from '../autenticacion/sesiones.service.js';
import type { Response } from 'express';
export declare class UsuariosController {
    private readonly usuariosService;
    private readonly sesionesService;
    constructor(usuariosService: UsuariosService, sesionesService: SesionesService);
    listarUsuarios(): Promise<{
        id: any;
        nombre: any;
        apellido: any;
        fechaNacimiento: any;
        biografia: any;
        nombreUsuario: any;
        email: any;
        perfil: any;
        imagenPerfil: any;
        creadoEn: any;
    }[]>;
    editarMiPerfil(solicitante: SolicitanteAutenticado, dto: EditarPerfilDto, respuesta: Response): Promise<{
        venceEn: number;
        id: any;
        nombre: any;
        apellido: any;
        fechaNacimiento: any;
        biografia: any;
        nombreUsuario: any;
        email: any;
        perfil: any;
        imagenPerfil: any;
        creadoEn: any;
    }>;
    obtenerMiPerfil(solicitante: SolicitanteAutenticado): Promise<{
        id: any;
        nombre: any;
        apellido: any;
        fechaNacimiento: any;
        biografia: any;
        nombreUsuario: any;
        email: any;
        perfil: any;
        imagenPerfil: any;
        creadoEn: any;
    }>;
    obtenerPerfilPorId(idUsuario: string): Promise<{
        id: any;
        nombre: any;
        apellido: any;
        fechaNacimiento: any;
        biografia: any;
        nombreUsuario: any;
        email: any;
        perfil: any;
        imagenPerfil: any;
        creadoEn: any;
    }>;
    actualizarImagenPerfil(solicitante: SolicitanteAutenticado, archivo: Express.Multer.File): Promise<{
        id: any;
        nombre: any;
        apellido: any;
        fechaNacimiento: any;
        biografia: any;
        nombreUsuario: any;
        email: any;
        perfil: any;
        imagenPerfil: any;
        creadoEn: any;
    }>;
}
