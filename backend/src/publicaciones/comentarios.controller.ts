import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { ComentarioDto, ListarComentariosDto } from './dto/comentario.dto.js';
import { ComentariosService } from './comentarios.service.js';

@Controller('publicaciones/:publicacionId/comentarios')
@UseGuards(GuardiaSesion)
export class ComentariosController {
  constructor(private readonly comentarios: ComentariosService) {}

  @Get()
  listar(@Param('publicacionId') id: string, @Query() consulta: ListarComentariosDto) {
    return this.comentarios.listar(id, consulta.offset, consulta.limit);
  }

  @Post()
  crear(@Param('publicacionId') id: string, @Body() dto: ComentarioDto, @Solicitante() usuario: SolicitanteAutenticado) {
    return this.comentarios.crear(id, dto.texto, usuario.sub);
  }

  @Put(':comentarioId')
  editar(@Param('publicacionId') id: string, @Param('comentarioId') comentarioId: string,
    @Body() dto: ComentarioDto, @Solicitante() usuario: SolicitanteAutenticado) {
    return this.comentarios.editar(id, comentarioId, dto.texto, usuario.sub);
  }
}
