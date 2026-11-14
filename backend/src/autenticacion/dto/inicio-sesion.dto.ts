import { IsEmail, IsString, MinLength, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';

export class InicioSesionDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @ValidateIf((dto) => dto.email !== undefined || !dto.nombreUsuario)
  @IsEmail({}, { message: 'Debe ingresar un email válido.' })
  email?: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @ValidateIf((dto) => dto.nombreUsuario !== undefined || !dto.email)
  @IsString({ message: 'El nombre de usuario es obligatorio.' })
  @MinLength(3, { message: 'El nombre de usuario debe tener al menos 3 caracteres.' })
  nombreUsuario?: string;

  @IsString({ message: 'La contraseña es obligatoria.' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  contrasena!: string;
}
