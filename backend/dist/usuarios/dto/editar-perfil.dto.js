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
import { IsDateString, IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
export class EditarPerfilDto {
    nombre;
    apellido;
    nombreUsuario;
    email;
    fechaNacimiento;
    biografia;
}
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString(),
    MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
    __metadata("design:type", String)
], EditarPerfilDto.prototype, "nombre", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString(),
    MinLength(1, { message: 'El apellido es obligatorio.' }),
    __metadata("design:type", String)
], EditarPerfilDto.prototype, "apellido", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value),
    IsString(),
    MinLength(3, { message: 'El nombre de usuario debe tener al menos 3 caracteres.' }),
    Matches(/^[a-zA-Z0-9._-]+$/, { message: 'El usuario solo admite letras, números, puntos, guiones y guiones bajos.' }),
    __metadata("design:type", String)
], EditarPerfilDto.prototype, "nombreUsuario", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value),
    IsEmail({}, { message: 'Ingresá un correo válido.' }),
    __metadata("design:type", String)
], EditarPerfilDto.prototype, "email", void 0);
__decorate([
    IsDateString({ strict: true }, { message: 'La fecha de nacimiento debe ser válida.' }),
    Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha debe tener formato AAAA-MM-DD.' }),
    __metadata("design:type", String)
], EditarPerfilDto.prototype, "fechaNacimiento", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString(),
    MinLength(1, { message: 'La biografía es obligatoria.' }),
    MaxLength(160, { message: 'La biografía no puede superar los 160 caracteres.' }),
    __metadata("design:type", String)
], EditarPerfilDto.prototype, "biografia", void 0);
//# sourceMappingURL=editar-perfil.dto.js.map