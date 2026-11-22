import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import { GuardiaAdministrador } from '../autenticacion/guardia-administrador.js';
import { PeriodoEstadisticasDto } from './dto/periodo-estadisticas.dto.js';
import { EstadisticasService } from './estadisticas.service.js';

@Controller('estadisticas')
@UseGuards(GuardiaSesion, GuardiaAdministrador)
export class EstadisticasController {
  constructor(private readonly estadisticas: EstadisticasService) {}

  @Get('publicaciones-por-usuario')
  publicacionesPorUsuario(@Query() periodo: PeriodoEstadisticasDto) {
    return this.estadisticas.publicacionesPorUsuario(periodo.desde, periodo.hasta);
  }

  @Get('comentarios-por-dia')
  comentariosPorDia(@Query() periodo: PeriodoEstadisticasDto) {
    return this.estadisticas.comentariosPorDia(periodo.desde, periodo.hasta);
  }

  @Get('comentarios-por-publicacion')
  comentariosPorPublicacion(@Query() periodo: PeriodoEstadisticasDto) {
    return this.estadisticas.comentariosPorPublicacion(periodo.desde, periodo.hasta);
  }
}
