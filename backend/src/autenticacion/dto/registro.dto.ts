import { IsEmail, IsString, Matches, MinLength } from 'class-validator';

export class RegistroDto {
  @IsString({ message: 'El nombre es obligatorio.' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  nombre!: string;

  @IsEmail({}, { message: 'Debe ingresar un email válido.' })
  email!: string;

  @IsString({ message: 'La contraseña es obligatoria.' })
  @Matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, {
    message:
      'La contraseña debe tener mínimo 8 caracteres, al menos una mayúscula y un número.',
  })
  contrasena!: string;
}
