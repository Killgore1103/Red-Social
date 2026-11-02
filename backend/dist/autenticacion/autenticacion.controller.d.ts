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
            id: string;
            nombre: string;
            email: string;
            rol: "usuario" | "administrador";
            creadoEn: string;
        };
    }>;
    iniciarSesion(dto: InicioSesionDto): Promise<{
        mensaje: string;
        token: string;
        usuario: {
            id: string;
            nombre: string;
            email: string;
            rol: "usuario" | "administrador";
            creadoEn: string;
        };
    }>;
    obtenerMiPerfil(solicitante: SolicitanteAutenticado): Promise<{
        id: string;
        nombre: string;
        email: string;
        rol: "usuario" | "administrador";
        creadoEn: string;
    }>;
}
