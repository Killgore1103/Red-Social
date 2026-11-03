import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaJwt } from '../autenticacion/guardia-jwt.js';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';
import { PublicacionesService } from './publicaciones.service.js';

@Controller('publicaciones')
@UseGuards(GuardiaJwt)
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}

  @Get()
  listar() {
    return this.publicacionesService.listarPublicaciones();
  }

  @Get(':id')
  obtenerUna(@Param('id') id: string) {
    return this.publicacionesService.obtenerPublicacion(id);
  }

  @Post()
  crear(
    @Body() dto: CrearPublicacionDto,
    @Solicitante() usuario: SolicitanteAutenticado,
  ) {
    return this.publicacionesService.crearPublicacion(dto, usuario);
  }

  @Put(':id')
  actualizar(
    @Param('id') id: string,
    @Body() dto: EditarPublicacionDto,
    @Solicitante() usuario: SolicitanteAutenticado,
  ) {
    return this.publicacionesService.actualizarPublicacion(id, dto, usuario);
  }

  @Delete(':id')
  eliminar(
    @Param('id') id: string,
    @Solicitante() usuario: SolicitanteAutenticado,
  ) {
    return this.publicacionesService.eliminarPublicacion(id, usuario);
  }
}
