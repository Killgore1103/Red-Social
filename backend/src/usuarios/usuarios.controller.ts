import {
  Controller,
  Delete,
  HttpCode,
  BadRequestException,
  Body,
  Get,
  Param,
  Post,
  Put,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import { GuardiaAdministrador } from '../autenticacion/guardia-administrador.js';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import { multerConfig } from '../config/multer.config.js';
import { ImagenInterceptor } from '../config/imagen.interceptor.js';
import { UsuariosService } from './usuarios.service.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
import { SesionesService } from '../autenticacion/sesiones.service.js';
import type { Response } from 'express';
import { AutenticacionService } from '../autenticacion/autenticacion.service.js';
import { RegistroDto } from '../autenticacion/dto/registro.dto.js';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService, private readonly sesionesService: SesionesService,
    private readonly autenticacion: AutenticacionService) {}

  @Post()
  @UseGuards(GuardiaSesion, GuardiaAdministrador)
  @UseInterceptors(FileInterceptor('imagen', multerConfig), ImagenInterceptor)
  crearUsuario(@Body() dto: RegistroDto, @UploadedFile() archivo?: Express.Multer.File) {
    return this.autenticacion.registrar({ ...dto, imagenPerfil: archivo?.path ?? dto.imagenPerfil });
  }

  @Get()
  @UseGuards(GuardiaSesion, GuardiaAdministrador)
  listarUsuarios() {
    return this.usuariosService.listarUsuarios();
  }

  @Delete(':id')
  @UseGuards(GuardiaSesion, GuardiaAdministrador)
  deshabilitar(@Param('id') id: string) {
    return this.usuariosService.cambiarHabilitacion(id, false);
  }

  @Post(':id/habilitar')
  @HttpCode(200)
  @UseGuards(GuardiaSesion, GuardiaAdministrador)
  habilitar(@Param('id') id: string) {
    return this.usuariosService.cambiarHabilitacion(id, true);
  }

  @Put('mi-perfil')
  @UseGuards(GuardiaSesion)
  async editarMiPerfil(
    @Solicitante() solicitante: SolicitanteAutenticado,
    @Body() dto: EditarPerfilDto,
    @Res({ passthrough: true }) respuesta: Response,
  ) {
    const usuario = await this.usuariosService.actualizarPerfil(solicitante.sub, dto);
    const venceEn = await this.sesionesService.crear(respuesta, usuario);
    return { ...usuario, venceEn };
  }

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
    const imagenPerfil = archivo.path;
    return this.usuariosService.actualizarImagenPerfil(solicitante.sub, imagenPerfil);
  }
}
