import { Transform } from 'class-transformer';
import { IsDateString, IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class EditarPerfilDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  nombre!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MinLength(1, { message: 'El apellido es obligatorio.' })
  apellido!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsString()
  @MinLength(3, { message: 'El nombre de usuario debe tener al menos 3 caracteres.' })
  @Matches(/^[a-zA-Z0-9._-]+$/, { message: 'El usuario solo admite letras, números, puntos, guiones y guiones bajos.' })
  nombreUsuario!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail({}, { message: 'Ingresá un correo válido.' })
  email!: string;

  @IsDateString({ strict: true }, { message: 'La fecha de nacimiento debe ser válida.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha debe tener formato AAAA-MM-DD.' })
  fechaNacimiento!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MinLength(1, { message: 'La biografía es obligatoria.' })
  @MaxLength(160, { message: 'La biografía no puede superar los 160 caracteres.' })
  biografia!: string;
}
