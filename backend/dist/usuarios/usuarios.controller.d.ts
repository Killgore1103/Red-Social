import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { UsuariosService } from './usuarios.service.js';
export declare class UsuariosController {
    private readonly usuariosService;
    constructor(usuariosService: UsuariosService);
    obtenerMiPerfil(solicitante: SolicitanteAutenticado): Promise<{
        id: any;
        nombre: any;
        nombreUsuario: any;
        email: any;
        creadoEn: any;
    }>;
    obtenerPerfilPorId(idUsuario: string): Promise<{
        id: any;
        nombre: any;
        nombreUsuario: any;
        email: any;
        creadoEn: any;
    }>;
}
