import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { SesionesService } from './sesiones.service.js';
import { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { Solicitante } from './decorador-solicitante.js';
import { GuardiaSesion } from './guardia-sesion.js';
import { AutenticacionService } from './autenticacion.service.js';
import type { SolicitanteAutenticado } from './solicitante.interface.js';

@Controller('autenticacion')
export class AutenticacionController {
  constructor(
    private readonly autenticacionService: AutenticacionService,
    private readonly sesionesService: SesionesService,
  ) {}

  @Post('registro')
  async registrar(
    @Body() dto: RegistroDto,
    @Res({ passthrough: true }) respuesta: Response,
  ) {
    const resultado = await this.autenticacionService.registrar(dto);
    const venceEn = await this.sesionesService.crear(respuesta, resultado.usuario);
    return { ...resultado, venceEn };
  }

  @Post('iniciar-sesion')
  async iniciarSesion(
    @Body() dto: InicioSesionDto,
    @Res({ passthrough: true }) respuesta: Response,
  ) {
    const resultado = await this.autenticacionService.iniciarSesion(dto);
    const venceEn = await this.sesionesService.crear(respuesta, resultado.usuario);
    return { ...resultado, venceEn };
  }

  @Get('mi-perfil')
  @UseGuards(GuardiaSesion)
  async obtenerMiPerfil(@Solicitante() solicitante: SolicitanteAutenticado) {
    const perfil = await this.autenticacionService.obtenerPerfil(solicitante.sub);
    return { ...perfil, venceEn: solicitante.exp! * 1000 };
  }

  @Post('cerrar-sesion')
  @HttpCode(200)
  cerrarSesion(@Res({ passthrough: true }) respuesta: Response) {
    this.sesionesService.cerrar(respuesta);
    return { mensaje: 'Sesión cerrada.' };
  }

  @Post('autorizar')
  @HttpCode(200)
  @UseGuards(GuardiaSesion)
  async autorizar(@Solicitante() usuario: SolicitanteAutenticado) {
    const perfil = await this.autenticacionService.obtenerPerfil(usuario.sub);
    return { ...perfil, venceEn: usuario.exp! * 1000 };
  }

  @Post('refrescar')
  @HttpCode(200)
  @UseGuards(GuardiaSesion)
  async refrescar(
    @Solicitante() usuario: SolicitanteAutenticado,
    @Res({ passthrough: true }) respuesta: Response,
  ) {
    const venceEn = await this.sesionesService.refrescar(respuesta, usuario);
    return { mensaje: 'Sesión extendida por 15 minutos.', venceEn };
  }
}
