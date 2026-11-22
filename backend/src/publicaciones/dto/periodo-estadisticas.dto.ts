import { IsDateString, Matches } from 'class-validator';

export class PeriodoEstadisticasDto {
  @IsDateString({ strict: true }, { message: 'La fecha desde debe ser válida.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Desde debe tener formato AAAA-MM-DD.' })
  desde!: string;

  @IsDateString({ strict: true }, { message: 'La fecha hasta debe ser válida.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Hasta debe tener formato AAAA-MM-DD.' })
  hasta!: string;
}
