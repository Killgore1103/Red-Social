import { IsIn, IsOptional } from 'class-validator';

export class ListarPublicacionesDto {
  @IsOptional()
  @IsIn(['fecha', 'likes'], { message: 'El orden debe ser fecha o likes.' })
  orden: 'fecha' | 'likes' = 'fecha';
}
