import { Model } from 'mongoose';
import { UsuarioDocument } from '../autenticacion/usuario.schema.js';
import type { EditarPerfilDto } from './dto/editar-perfil.dto.js';
export declare class UsuariosService {
    private readonly usuarioModel;
    constructor(usuarioModel: Model<UsuarioDocument>);
    private serializarUsuario;
    actualizarImagenPerfil(idUsuario: string, imagenPerfil: string): Promise<{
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
    actualizarPerfil(idUsuario: string, dto: EditarPerfilDto): Promise<{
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
    obtenerPorId(idUsuario: string): Promise<{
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
    obtenerNombresUsuario(ids: string[]): Promise<Map<string, string>>;
    listarUsuarios(): Promise<{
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
    }[]>;
    cambiarHabilitacion(id: string, habilitado: boolean): Promise<{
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
}
