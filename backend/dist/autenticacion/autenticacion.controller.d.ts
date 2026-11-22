import type { Response } from 'express';
import { SesionesService } from './sesiones.service.js';
import { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { AutenticacionService } from './autenticacion.service.js';
import type { SolicitanteAutenticado } from './solicitante.interface.js';
export declare class AutenticacionController {
    private readonly autenticacionService;
    private readonly sesionesService;
    constructor(autenticacionService: AutenticacionService, sesionesService: SesionesService);
    registrar(dto: RegistroDto, respuesta: Response): Promise<{
        venceEn: number;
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
            habilitado: boolean;
            imagenPerfil: any;
            creadoEn: any;
        };
    }>;
    iniciarSesion(dto: InicioSesionDto, respuesta: Response): Promise<{
        venceEn: number;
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
            habilitado: boolean;
            imagenPerfil: any;
            creadoEn: any;
        };
    }>;
    obtenerMiPerfil(solicitante: SolicitanteAutenticado): Promise<{
        venceEn: number;
        id: any;
        nombre: any;
        apellido: any;
        fechaNacimiento: any;
        biografia: any;
        nombreUsuario: any;
        email: any;
        perfil: any;
        habilitado: boolean;
        imagenPerfil: any;
        creadoEn: any;
    }>;
    cerrarSesion(respuesta: Response): {
        mensaje: string;
    };
    autorizar(usuario: SolicitanteAutenticado): Promise<{
        venceEn: number;
        id: any;
        nombre: any;
        apellido: any;
        fechaNacimiento: any;
        biografia: any;
        nombreUsuario: any;
        email: any;
        perfil: any;
        habilitado: boolean;
        imagenPerfil: any;
        creadoEn: any;
    }>;
    refrescar(usuario: SolicitanteAutenticado, respuesta: Response): Promise<{
        mensaje: string;
        venceEn: number;
    }>;
}
