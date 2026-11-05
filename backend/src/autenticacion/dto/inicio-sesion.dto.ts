import { IsEmail, IsOptional, IsString, MinLength, ValidateIf } from 'class-validator';

export class InicioSesionDto {
  @ValidateIf((dto) => !dto.nombreUsuario)
  @IsEmail({}, { message: 'Debe ingresar un email válido.' })
  @IsOptional()
  email?: string;

  @ValidateIf((dto) => !dto.email)
  @IsString({ message: 'El nombre de usuario es obligatorio.' })
  @MinLength(3, { message: 'El nombre de usuario debe tener al menos 3 caracteres.' })
  @IsOptional()
  nombreUsuario?: string;

  @IsString({ message: 'La contraseña es obligatoria.' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  contrasena!: string;
}
