import { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { AutenticacionService } from './autenticacion.service.js';
import type { SolicitanteAutenticado } from './solicitante.interface.js';
export declare class AutenticacionController {
    private readonly autenticacionService;
    constructor(autenticacionService: AutenticacionService);
    registrar(dto: RegistroDto): Promise<{
        mensaje: string;
        token: string;
        usuario: {
            id: any;
            nombre: any;
            nombreUsuario: any;
            email: any;
            imagenPerfil: any;
            creadoEn: any;
        };
    }>;
    iniciarSesion(dto: InicioSesionDto): Promise<{
        mensaje: string;
        token: string;
        usuario: {
            id: any;
            nombre: any;
            nombreUsuario: any;
            email: any;
            imagenPerfil: any;
            creadoEn: any;
        };
    }>;
    obtenerMiPerfil(solicitante: SolicitanteAutenticado): Promise<{
        id: any;
        nombre: any;
        nombreUsuario: any;
        email: any;
        imagenPerfil: any;
        creadoEn: any;
    }>;
}
