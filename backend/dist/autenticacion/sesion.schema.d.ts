import type { HydratedDocument } from 'mongoose';
export type SesionDocument = HydratedDocument<Sesion>;
export declare class Sesion {
    identificador: string;
    usuarioId: string;
    email: string;
    venceEn: Date;
}
export declare const SesionSchema: import("mongoose").Schema<Sesion, import("mongoose").Model<Sesion, any, any, any, any, any, Sesion & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Sesion, import("mongoose").Document<unknown, {}, Sesion, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Sesion & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    identificador?: import("mongoose").SchemaDefinitionProperty<string, Sesion, import("mongoose").Document<unknown, {}, Sesion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Sesion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    usuarioId?: import("mongoose").SchemaDefinitionProperty<string, Sesion, import("mongoose").Document<unknown, {}, Sesion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Sesion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    email?: import("mongoose").SchemaDefinitionProperty<string, Sesion, import("mongoose").Document<unknown, {}, Sesion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Sesion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    venceEn?: import("mongoose").SchemaDefinitionProperty<Date, Sesion, import("mongoose").Document<unknown, {}, Sesion, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Sesion & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Sesion>;
