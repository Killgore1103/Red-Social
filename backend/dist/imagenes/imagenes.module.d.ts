import { Model } from 'mongoose';
import type { Response } from 'express';
export declare class Imagen {
    nombre: string;
    tipo: string;
    datos: Buffer;
}
export declare const ImagenSchema: import("mongoose").Schema<Imagen, Model<Imagen, any, any, any, any, any, Imagen & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Imagen, import("mongoose").Document<unknown, {}, Imagen, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Imagen & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    nombre?: import("mongoose").SchemaDefinitionProperty<string, Imagen, import("mongoose").Document<unknown, {}, Imagen, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Imagen & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    tipo?: import("mongoose").SchemaDefinitionProperty<string, Imagen, import("mongoose").Document<unknown, {}, Imagen, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Imagen & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    datos?: import("mongoose").SchemaDefinitionProperty<Buffer<ArrayBufferLike>, Imagen, import("mongoose").Document<unknown, {}, Imagen, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Imagen & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Imagen>;
export declare class ImagenesService {
    private readonly imagenes;
    constructor(imagenes: Model<Imagen>);
    guardar(archivo: Express.Multer.File): Promise<{
        id: string;
        url: string;
    }>;
    eliminar(id: string): Promise<void>;
    obtener(nombre: string): Promise<import("mongoose").Document<unknown, {}, Imagen, {}, import("mongoose").DefaultSchemaOptions> & Imagen & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
export declare class ImagenesController {
    private readonly imagenes;
    constructor(imagenes: ImagenesService);
    obtener(nombre: string, respuesta: Response): Promise<void>;
}
export declare class ImagenesModule {
}
