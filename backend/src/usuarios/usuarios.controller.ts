import {
  Controller,
  BadRequestException,
  Get,
  Param,
  Post,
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
import { UsuariosService } from './usuarios.service.js';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('mi-perfil')
  @UseGuards(GuardiaSesion)
  async obtenerMiPerfil(@Solicitante() solicitante: SolicitanteAutenticado) {
    return this.usuariosService.obtenerPorId(solicitante.sub);
  }

  @Get('perfil/:id')
  @UseGuards(GuardiaSesion)
  async obtenerPerfilPorId(@Param('id') idUsuario: string) {
    return this.usuariosService.obtenerPorId(idUsuario);
  }

  @Post('mi-perfil/imagen')
  @UseGuards(GuardiaSesion)
  @UseInterceptors(FileInterceptor('imagen', multerConfig), ImagenInterceptor)
  async actualizarImagenPerfil(
    @Solicitante() solicitante: SolicitanteAutenticado,
    @UploadedFile() archivo: Express.Multer.File,
  ) {
    if (!archivo) throw new BadRequestException('Debés adjuntar una imagen.');
    const imagenPerfil = `/uploads/${archivo.filename}`;
    return this.usuariosService.actualizarImagenPerfil(solicitante.sub, imagenPerfil);
  }
}
