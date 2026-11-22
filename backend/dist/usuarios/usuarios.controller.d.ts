import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { UsuariosService } from './usuarios.service.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
import { SesionesService } from '../autenticacion/sesiones.service.js';
import type { Response } from 'express';
import { AutenticacionService } from '../autenticacion/autenticacion.service.js';
import { RegistroDto } from '../autenticacion/dto/registro.dto.js';
export declare class UsuariosController {
    private readonly usuariosService;
    private readonly sesionesService;
    private readonly autenticacion;
    constructor(usuariosService: UsuariosService, sesionesService: SesionesService, autenticacion: AutenticacionService);
    crearUsuario(dto: RegistroDto, archivo?: Express.Multer.File): Promise<{
        mensaje: string;
        usuario: {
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
        };
    }>;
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
