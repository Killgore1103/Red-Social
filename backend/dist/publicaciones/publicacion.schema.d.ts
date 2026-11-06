import { HydratedDocument } from 'mongoose';
export type PublicacionDocument = HydratedDocument<Publicacion>;
export declare class Publicacion {
    eliminada: boolean;
    titulo: string;
    cuerpo: string;
    imagenUrl?: string | null;
    autorId: string;
    autorNombre: string;
    autorEmail: string;
    cantidadLikes: number;
    likes: string[];
    comentarios: Array<{
        autor: string;
        texto: string;
        creadoEn: Date;
    }>;
    creadoEn: Date;
    actualizadoEn: Date;
}
export declare const PublicacionSchema: import("mongoose").Schema<Publicacion, import("mongoose").Model<Publicacion, any, any, any, any, any, Publicacion & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    eliminada?: import("mongoose").SchemaDefinitionProperty<boolean, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    titulo?: import("mongoose").SchemaDefinitionProperty<string, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    cuerpo?: import("mongoose").SchemaDefinitionProperty<string, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    imagenUrl?: import("mongoose").SchemaDefinitionProperty<string | null | undefined, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    autorId?: import("mongoose").SchemaDefinitionProperty<string, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    autorNombre?: import("mongoose").SchemaDefinitionProperty<string, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    autorEmail?: import("mongoose").SchemaDefinitionProperty<string, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    cantidadLikes?: import("mongoose").SchemaDefinitionProperty<number, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    likes?: import("mongoose").SchemaDefinitionProperty<string[], Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    comentarios?: import("mongoose").SchemaDefinitionProperty<{
        autor: string;
        texto: string;
        creadoEn: Date;
    }[], Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    creadoEn?: import("mongoose").SchemaDefinitionProperty<Date, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    actualizadoEn?: import("mongoose").SchemaDefinitionProperty<Date, Publicacion, import("mongoose").Document<unknown, {}, Publicacion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Publicacion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Publicacion>;
