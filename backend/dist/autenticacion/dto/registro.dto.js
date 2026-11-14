var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsDateString, IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
export class RegistroDto {
    perfil = 'usuario';
    nombre;
    apellido;
    fechaNacimiento;
    biografia;
    nombreUsuario;
    email;
    contrasena;
    imagenPerfil;
}
__decorate([
    IsIn(['usuario', 'administrador'], { message: 'El perfil debe ser usuario o administrador.' }),
    __metadata("design:type", String)
], RegistroDto.prototype, "perfil", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString({ message: 'El nombre es obligatorio.' }),
    MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
    __metadata("design:type", String)
], RegistroDto.prototype, "nombre", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString({ message: 'El apellido es obligatorio.' }),
    Matches(/\S/, { message: 'El apellido no puede estar vacío.' }),
    __metadata("design:type", String)
], RegistroDto.prototype, "apellido", void 0);
__decorate([
    IsDateString({ strict: true }, { message: 'La fecha de nacimiento debe ser válida.' }),
    Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha de nacimiento debe tener formato AAAA-MM-DD.' }),
    __metadata("design:type", String)
], RegistroDto.prototype, "fechaNacimiento", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString({ message: 'La descripción es obligatoria.' }),
    Matches(/\S/, { message: 'La descripción no puede estar vacía.' }),
    MaxLength(160, { message: 'La descripción no puede superar los 160 caracteres.' }),
    __metadata("design:type", String)
], RegistroDto.prototype, "biografia", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsString({ message: 'El nombre de usuario es obligatorio.' }),
    MinLength(3, { message: 'El nombre de usuario debe tener al menos 3 caracteres.' }),
    Matches(/^[a-zA-Z0-9._-]+$/, {
        message: 'El nombre de usuario solo puede tener letras, números, puntos, guiones y guiones bajos.',
    }),
    __metadata("design:type", String)
], RegistroDto.prototype, "nombreUsuario", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim() : value),
    IsEmail({}, { message: 'Debe ingresar un email válido.' }),
    __metadata("design:type", String)
], RegistroDto.prototype, "email", void 0);
__decorate([
    IsString({ message: 'La contraseña es obligatoria.' }),
    Matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, {
        message: 'La contraseña debe tener mínimo 8 caracteres, al menos una mayúscula y un número.',
    }),
    __metadata("design:type", String)
], RegistroDto.prototype, "contrasena", void 0);
__decorate([
    IsOptional(),
    IsString({ message: 'La foto de perfil debe ser una URL válida.' }),
    __metadata("design:type", String)
], RegistroDto.prototype, "imagenPerfil", void 0);
//# sourceMappingURL=registro.dto.js.map