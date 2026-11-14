var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Global, Injectable, Module, NotFoundException, Param, Res } from '@nestjs/common';
import { InjectModel, MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'node:crypto';
const extensiones = {
    'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp',
};
let Imagen = class Imagen {
    nombre;
    tipo;
    datos;
};
__decorate([
    Prop({ required: true, unique: true }),
    __metadata("design:type", String)
], Imagen.prototype, "nombre", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", String)
], Imagen.prototype, "tipo", void 0);
__decorate([
    Prop({ required: true, type: Buffer }),
    __metadata("design:type", Buffer)
], Imagen.prototype, "datos", void 0);
Imagen = __decorate([
    Schema({ collection: 'imagenes' })
], Imagen);
export { Imagen };
export const ImagenSchema = SchemaFactory.createForClass(Imagen);
let ImagenesService = class ImagenesService {
    imagenes;
    constructor(imagenes) {
        this.imagenes = imagenes;
    }
    async guardar(archivo) {
        const nombre = `${randomUUID()}${extensiones[archivo.mimetype]}`;
        await this.imagenes.create({ nombre, tipo: archivo.mimetype, datos: archivo.buffer });
        return nombre;
    }
    async eliminar(nombre) {
        await this.imagenes.deleteOne({ nombre }).exec();
    }
    async obtener(nombre) {
        const imagen = await this.imagenes.findOne({ nombre }).exec();
        if (!imagen)
            throw new NotFoundException('No se encontró la imagen.');
        return imagen;
    }
};
ImagenesService = __decorate([
    Injectable(),
    __param(0, InjectModel(Imagen.name)),
    __metadata("design:paramtypes", [Model])
], ImagenesService);
export { ImagenesService };
let ImagenesController = class ImagenesController {
    imagenes;
    constructor(imagenes) {
        this.imagenes = imagenes;
    }
    async obtener(nombre, respuesta) {
        const imagen = await this.imagenes.obtener(nombre);
        respuesta.set({ 'Content-Type': imagen.tipo, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=86400' });
        respuesta.send(imagen.datos);
    }
};
__decorate([
    Get(':nombre'),
    __param(0, Param('nombre')),
    __param(1, Res()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ImagenesController.prototype, "obtener", null);
ImagenesController = __decorate([
    Controller('uploads'),
    __metadata("design:paramtypes", [ImagenesService])
], ImagenesController);
export { ImagenesController };
let ImagenesModule = class ImagenesModule {
};
ImagenesModule = __decorate([
    Global(),
    Module({
        imports: [MongooseModule.forFeature([{ name: Imagen.name, schema: ImagenSchema }])],
        controllers: [ImagenesController], providers: [ImagenesService], exports: [ImagenesService],
    })
], ImagenesModule);
export { ImagenesModule };
//# sourceMappingURL=imagenes.module.js.map