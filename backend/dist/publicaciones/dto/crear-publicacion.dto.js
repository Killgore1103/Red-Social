var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsOptional, IsString, IsUrl, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
export class CrearPublicacionDto {
    titulo;
    contenido;
    cuerpo;
    mensaje;
    imagenUrl;
    imagen;
}
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString({ message: 'El título es obligatorio.' }),
    MinLength(3, { message: 'El título debe tener al menos 3 caracteres.' }),
    MaxLength(80, { message: 'El título no puede superar los 80 caracteres.' }),
    __metadata("design:type", String)
], CrearPublicacionDto.prototype, "titulo", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    ValidateIf((dto) => dto.contenido !== undefined || (!dto.cuerpo && !dto.mensaje)),
    IsString({ message: 'El contenido es obligatorio.' }),
    MinLength(10, { message: 'El contenido debe tener al menos 10 caracteres.' }),
    MaxLength(500, { message: 'El contenido no puede superar los 500 caracteres.' }),
    __metadata("design:type", String)
], CrearPublicacionDto.prototype, "contenido", void 0);
__decorate([
    IsOptional(),
    IsString({ message: 'El cuerpo es obligatorio.' }),
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    MinLength(10, { message: 'El cuerpo debe tener al menos 10 caracteres.' }),
    MaxLength(500, { message: 'El cuerpo no puede superar los 500 caracteres.' }),
    __metadata("design:type", String)
], CrearPublicacionDto.prototype, "cuerpo", void 0);
__decorate([
    IsOptional(),
    IsString({ message: 'El mensaje es obligatorio.' }),
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    MinLength(10, { message: 'El mensaje debe tener al menos 10 caracteres.' }),
    MaxLength(500, { message: 'El mensaje no puede superar los 500 caracteres.' }),
    __metadata("design:type", String)
], CrearPublicacionDto.prototype, "mensaje", void 0);
__decorate([
    IsOptional(),
    IsUrl({}, { message: 'La URL de la imagen no es válida.' }),
    __metadata("design:type", String)
], CrearPublicacionDto.prototype, "imagenUrl", void 0);
__decorate([
    IsOptional(),
    IsUrl({}, { message: 'La URL de la imagen no es válida.' }),
    __metadata("design:type", String)
], CrearPublicacionDto.prototype, "imagen", void 0);
//# sourceMappingURL=crear-publicacion.dto.js.map