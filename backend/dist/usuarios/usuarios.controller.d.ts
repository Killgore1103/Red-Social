import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { UsuariosService } from './usuarios.service.js';
export declare class UsuariosController {
    private readonly usuariosService;
    constructor(usuariosService: UsuariosService);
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
