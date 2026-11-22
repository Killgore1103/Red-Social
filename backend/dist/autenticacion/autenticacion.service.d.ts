import { Model } from 'mongoose';
import type { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import type { RegistroDto } from './dto/registro.dto.js';
import { UsuarioDocument } from './usuario.schema.js';
export declare class AutenticacionService {
    private readonly usuarioModel;
    constructor(usuarioModel: Model<UsuarioDocument>);
    private serializarUsuario;
    registrar(dto: RegistroDto): Promise<{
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
    iniciarSesion(dto: InicioSesionDto): Promise<{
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
    obtenerPerfil(idUsuario: string): Promise<{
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
    validarUsuarioHabilitado(idUsuario: string): Promise<void>;
}
