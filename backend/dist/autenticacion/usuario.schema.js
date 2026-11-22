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
let Usuario = class Usuario {
    nombre;
    apellido;
    fechaNacimiento;
    biografia;
    nombreUsuario;
    email;
    perfil;
    habilitado;
    contrasena;
    imagenPerfil;
    creadoEn;
};
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Usuario.prototype, "nombre", void 0);
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Usuario.prototype, "apellido", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", String)
], Usuario.prototype, "fechaNacimiento", void 0);
__decorate([
    Prop({ required: true, trim: true, maxlength: 160 }),
    __metadata("design:type", String)
], Usuario.prototype, "biografia", void 0);
__decorate([
    Prop({ required: true, unique: true, lowercase: true, trim: true }),
    __metadata("design:type", String)
], Usuario.prototype, "nombreUsuario", void 0);
__decorate([
    Prop({ required: true, unique: true, lowercase: true, trim: true }),
    __metadata("design:type", String)
], Usuario.prototype, "email", void 0);
__decorate([
    Prop({ required: true, enum: ['usuario', 'administrador'], default: 'usuario' }),
    __metadata("design:type", String)
], Usuario.prototype, "perfil", void 0);
__decorate([
    Prop({ default: true }),
    __metadata("design:type", Boolean)
], Usuario.prototype, "habilitado", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", String)
], Usuario.prototype, "contrasena", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Usuario.prototype, "imagenPerfil", void 0);
__decorate([
    Prop({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], Usuario.prototype, "creadoEn", void 0);
Usuario = __decorate([
    Schema({ collection: 'usuarios' })
], Usuario);
export { Usuario };
export const UsuarioSchema = SchemaFactory.createForClass(Usuario);
//# sourceMappingURL=usuario.schema.js.map