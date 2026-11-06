import {
  Controller,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaJwt } from '../autenticacion/guardia-jwt.js';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { multerConfig } from '../config/multer.config.js';
import { UsuariosService } from './usuarios.service.js';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('mi-perfil')
  @UseGuards(GuardiaJwt)
  async obtenerMiPerfil(@Solicitante() solicitante: SolicitanteAutenticado) {
    return this.usuariosService.obtenerPorId(solicitante.sub);
  }

  @Get('perfil/:id')
  @UseGuards(GuardiaJwt)
  async obtenerPerfilPorId(@Param('id') idUsuario: string) {
    return this.usuariosService.obtenerPorId(idUsuario);
  }

  @Post('mi-perfil/imagen')
  @UseGuards(GuardiaJwt)
  @UseInterceptors(FileInterceptor('imagen', multerConfig))
  async actualizarImagenPerfil(
    @Solicitante() solicitante: SolicitanteAutenticado,
    @UploadedFile() archivo: Express.Multer.File,
  ) {
    const imagenPerfil = `/uploads/${archivo.filename}`;
    return this.usuariosService.actualizarImagenPerfil(solicitante.sub, imagenPerfil);
  }
}
