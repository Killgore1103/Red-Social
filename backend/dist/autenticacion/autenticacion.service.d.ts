import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import type { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import type { RegistroDto } from './dto/registro.dto.js';
import { UsuarioDocument } from './usuario.schema.js';
export declare class AutenticacionService {
    private readonly jwtService;
    private readonly usuarioModel;
    constructor(jwtService: JwtService, usuarioModel: Model<UsuarioDocument>);
    private serializarUsuario;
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
    obtenerPerfil(idUsuario: string): Promise<{
        id: any;
        nombre: any;
        nombreUsuario: any;
        email: any;
        imagenPerfil: any;
        creadoEn: any;
    }>;
}
