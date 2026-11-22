import { HydratedDocument } from 'mongoose';
export type UsuarioDocument = HydratedDocument<Usuario>;
export declare class Usuario {
    nombre: string;
    apellido: string;
    fechaNacimiento: string;
    biografia: string;
    nombreUsuario: string;
    email: string;
    perfil: 'usuario' | 'administrador';
    habilitado: boolean;
    contrasena: string;
    imagenPerfil?: string | null;
    creadoEn: Date;
}
export declare const UsuarioSchema: import("mongoose").Schema<Usuario, import("mongoose").Model<Usuario, any, any, any, any, any, Usuario & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    nombre?: import("mongoose").SchemaDefinitionProperty<string, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    apellido?: import("mongoose").SchemaDefinitionProperty<string, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fechaNacimiento?: import("mongoose").SchemaDefinitionProperty<string, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    biografia?: import("mongoose").SchemaDefinitionProperty<string, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    nombreUsuario?: import("mongoose").SchemaDefinitionProperty<string, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    email?: import("mongoose").SchemaDefinitionProperty<string, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    perfil?: import("mongoose").SchemaDefinitionProperty<"usuario" | "administrador", Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    habilitado?: import("mongoose").SchemaDefinitionProperty<boolean, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    contrasena?: import("mongoose").SchemaDefinitionProperty<string, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    imagenPerfil?: import("mongoose").SchemaDefinitionProperty<string | null | undefined, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    creadoEn?: import("mongoose").SchemaDefinitionProperty<Date, Usuario, import("mongoose").Document<unknown, {}, Usuario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Usuario>;
