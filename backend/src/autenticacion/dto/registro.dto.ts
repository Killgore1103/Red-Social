import { IsEmail, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class RegistroDto {
  @IsString({ message: 'El nombre es obligatorio.' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  nombre!: string;

  @IsString({ message: 'El nombre de usuario es obligatorio.' })
  @MinLength(3, { message: 'El nombre de usuario debe tener al menos 3 caracteres.' })
  @Matches(/^[a-zA-Z0-9._-]+$/, {
    message: 'El nombre de usuario solo puede tener letras, números, puntos, guiones y guiones bajos.',
  })
  nombreUsuario!: string;

  @IsEmail({}, { message: 'Debe ingresar un email válido.' })
  email!: string;

  @IsString({ message: 'La contraseña es obligatoria.' })
  @Matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, {
    message:
      'La contraseña debe tener mínimo 8 caracteres, al menos una mayúscula y un número.',
  })
  contrasena!: string;

  @IsOptional()
  @IsString({ message: 'La foto de perfil debe ser una URL válida.' })
  imagenPerfil?: string;
}
