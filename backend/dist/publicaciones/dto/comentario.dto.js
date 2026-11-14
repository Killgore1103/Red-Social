var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Transform } from 'class-transformer';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
export class ComentarioDto {
    texto;
}
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString(),
    MinLength(1, { message: 'Escribí un comentario.' }),
    MaxLength(500, { message: 'El comentario no puede superar 500 caracteres.' }),
    __metadata("design:type", String)
], ComentarioDto.prototype, "texto", void 0);
export class ListarComentariosDto {
    offset = 0;
    limit = 5;
}
__decorate([
    Transform(({ value }) => Number(value)),
    IsInt(),
    Min(0),
    __metadata("design:type", Object)
], ListarComentariosDto.prototype, "offset", void 0);
__decorate([
    Transform(({ value }) => Number(value)),
    IsInt(),
    Min(1),
    Max(50),
    __metadata("design:type", Object)
], ListarComentariosDto.prototype, "limit", void 0);
//# sourceMappingURL=comentario.dto.js.map