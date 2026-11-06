var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
let Publicacion = class Publicacion {
    eliminada;
    titulo;
    cuerpo;
    imagenUrl;
    autorId;
    autorNombre;
    autorEmail;
    cantidadLikes;
    likes;
    comentarios;
    creadoEn;
    actualizadoEn;
};
__decorate([
    Prop({ required: true, default: false }),
    __metadata("design:type", Boolean)
], Publicacion.prototype, "eliminada", void 0);
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Publicacion.prototype, "titulo", void 0);
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Publicacion.prototype, "cuerpo", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Publicacion.prototype, "imagenUrl", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", String)
], Publicacion.prototype, "autorId", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", String)
], Publicacion.prototype, "autorNombre", void 0);
__decorate([
    Prop({ required: true, lowercase: true }),
    __metadata("design:type", String)
], Publicacion.prototype, "autorEmail", void 0);
__decorate([
    Prop({ required: true, default: 0 }),
    __metadata("design:type", Number)
], Publicacion.prototype, "cantidadLikes", void 0);
__decorate([
    Prop({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Publicacion.prototype, "likes", void 0);
__decorate([
    Prop({
        type: [
            {
                autor: { type: String, required: true },
                texto: { type: String, required: true },
                creadoEn: { type: Date, default: () => new Date() },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], Publicacion.prototype, "comentarios", void 0);
__decorate([
    Prop({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], Publicacion.prototype, "creadoEn", void 0);
__decorate([
    Prop({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], Publicacion.prototype, "actualizadoEn", void 0);
Publicacion = __decorate([
    Schema({ collection: 'publicaciones' })
], Publicacion);
export { Publicacion };
export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);
//# sourceMappingURL=publicacion.schema.js.map