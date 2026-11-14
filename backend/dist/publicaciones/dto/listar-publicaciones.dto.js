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
import { IsIn, IsInt, IsMongoId, IsOptional, Max, Min } from 'class-validator';
export class ListarPublicacionesDto {
    orden = 'fecha';
    offset = 0;
    limit = 10;
    autorId;
}
__decorate([
    IsOptional(),
    IsIn(['fecha', 'likes'], { message: 'El orden debe ser fecha o likes.' }),
    __metadata("design:type", String)
], ListarPublicacionesDto.prototype, "orden", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value),
    IsInt({ message: 'El offset debe ser un entero.' }),
    Min(0, { message: 'El offset no puede ser negativo.' }),
    __metadata("design:type", Object)
], ListarPublicacionesDto.prototype, "offset", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value),
    IsInt({ message: 'El limit debe ser un entero.' }),
    Min(1, { message: 'El limit debe ser al menos 1.' }),
    Max(50, { message: 'El limit no puede superar 50.' }),
    __metadata("design:type", Object)
], ListarPublicacionesDto.prototype, "limit", void 0);
__decorate([
    IsOptional(),
    IsMongoId({ message: 'El autorId debe ser un identificador de usuario válido.' }),
    __metadata("design:type", String)
], ListarPublicacionesDto.prototype, "autorId", void 0);
//# sourceMappingURL=listar-publicaciones.dto.js.map