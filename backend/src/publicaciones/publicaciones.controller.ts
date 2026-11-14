import {
  Body,
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { multerConfig } from '../config/multer.config.js';
import { ImagenInterceptor } from '../config/imagen.interceptor.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';
import { ListarPublicacionesDto } from './dto/listar-publicaciones.dto.js';
import { PublicacionesService } from './publicaciones.service.js';

@Controller('publicaciones')
@UseGuards(GuardiaSesion)
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}

  @Get()
  async listar(@Solicitante() usuario: SolicitanteAutenticado, @Query() consulta: ListarPublicacionesDto) {
    const [publicaciones, total] = await Promise.all([
      this.publicacionesService.listarPublicaciones(usuario.sub, consulta.orden, consulta),
      this.publicacionesService.contarPublicaciones(consulta.autorId),
    ]);
    return { publicaciones, total, offset: consulta.offset, limit: consulta.limit };
  }

  @Get(':id')
  async obtenerUna(@Param('id') id: string, @Solicitante() usuario: SolicitanteAutenticado) {
    const { comentarios, ...publicacion } = await this.publicacionesService.obtenerPublicacion(id, usuario.sub);
    return publicacion;
  }

  @Post(':id/likes')
  darLike(@Param('id') id: string, @Solicitante() usuario: SolicitanteAutenticado) {
    return this.publicacionesService.cambiarLike(id, usuario.sub, true);
  }

  @Delete(':id/likes')
  quitarLike(@Param('id') id: string, @Solicitante() usuario: SolicitanteAutenticado) {
    return this.publicacionesService.cambiarLike(id, usuario.sub, false);
  }

  @Post()
  @UseInterceptors(FileInterceptor('imagen', multerConfig), ImagenInterceptor)
  crear(
    @Body() dto: CrearPublicacionDto,
    @Solicitante() usuario: SolicitanteAutenticado,
    @UploadedFile() archivo?: Express.Multer.File,
  ) {
    return this.publicacionesService.crearPublicacion(dto, usuario, archivo ? `/uploads/${archivo.filename}` : undefined);
  }

  @Post(':id/imagen')
  @UseInterceptors(FileInterceptor('imagen', multerConfig), ImagenInterceptor)
  async subirImagen(
    @Param('id') id: string,
    @Solicitante() usuario: SolicitanteAutenticado,
    @UploadedFile() archivo: Express.Multer.File,
  ) {
    if (!archivo) throw new BadRequestException('Debés adjuntar una imagen.');
    const imagenUrl = `/uploads/${archivo.filename}`;
    return this.publicacionesService.actualizarImagen(id, usuario, imagenUrl);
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
