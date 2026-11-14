import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsMongoId, IsOptional, Max, Min } from 'class-validator';

export class ListarPublicacionesDto {
  @IsOptional()
  @IsIn(['fecha', 'likes'], { message: 'El orden debe ser fecha o likes.' })
  orden: 'fecha' | 'likes' = 'fecha';

  @Transform(({ value }) => typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value)
  @IsInt({ message: 'El offset debe ser un entero.' })
  @Min(0, { message: 'El offset no puede ser negativo.' })
  offset = 0;

  @Transform(({ value }) => typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value)
  @IsInt({ message: 'El limit debe ser un entero.' })
  @Min(1, { message: 'El limit debe ser al menos 1.' })
  @Max(50, { message: 'El limit no puede superar 50.' })
  limit = 10;

  @IsOptional()
  @IsMongoId({ message: 'El autorId debe ser un identificador de usuario válido.' })
  autorId?: string;
}
