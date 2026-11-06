import { Model } from 'mongoose';
import { UsuarioDocument } from '../autenticacion/usuario.schema.js';
export declare class UsuariosService {
    private readonly usuarioModel;
    constructor(usuarioModel: Model<UsuarioDocument>);
    private serializarUsuario;
    obtenerPorId(idUsuario: string): Promise<{
        id: any;
        nombre: any;
        nombreUsuario: any;
        email: any;
        creadoEn: any;
    }>;
}
