import { JwtService } from '@nestjs/jwt';
import type { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import type { RegistroDto } from './dto/registro.dto.js';
export declare class AutenticacionService {
    private readonly jwtService;
    private readonly usuarios;
    constructor(jwtService: JwtService);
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
    obtenerPerfil(idUsuario: string): Promise<{
        id: string;
        nombre: string;
        email: string;
        rol: "usuario" | "administrador";
        creadoEn: string;
    }>;
}
