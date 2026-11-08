import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class EditarPublicacionDto {
  @IsOptional()
  @IsString({ message: 'El título debe ser un texto.' })
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @MinLength(3, { message: 'El título debe tener al menos 3 caracteres.' })
  @MaxLength(80, { message: 'El título no puede superar los 80 caracteres.' })
  titulo?: string;

  @IsOptional()
  @IsString({ message: 'El contenido debe ser un texto.' })
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @MinLength(10, { message: 'El contenido debe tener al menos 10 caracteres.' })
  @MaxLength(500, { message: 'El contenido no puede superar los 500 caracteres.' })
  contenido?: string;

  @IsOptional()
  @IsString({ message: 'El cuerpo debe ser un texto.' })
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @MinLength(10, { message: 'El cuerpo debe tener al menos 10 caracteres.' })
  @MaxLength(500, { message: 'El cuerpo no puede superar los 500 caracteres.' })
  cuerpo?: string;

  @IsOptional()
  @IsString({ message: 'El mensaje debe ser un texto.' })
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @MinLength(10, { message: 'El mensaje debe tener al menos 10 caracteres.' })
  @MaxLength(500, { message: 'El mensaje no puede superar los 500 caracteres.' })
  mensaje?: string;

  @IsOptional()
  @IsUrl({}, { message: 'La URL de la imagen no es válida.' })
  imagenUrl?: string;

  @IsOptional()
  @IsUrl({}, { message: 'La URL de la imagen no es válida.' })
  imagen?: string;
}
