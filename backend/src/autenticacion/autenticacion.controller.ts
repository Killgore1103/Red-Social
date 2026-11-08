import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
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
    @Req() solicitud: Request,
    @Res({ passthrough: true }) respuesta: Response,
  ) {
    const resultado = await this.autenticacionService.registrar(dto);
    await this.sesionesService.crear(solicitud, respuesta, resultado.usuario);
    return resultado;
  }

  @Post('iniciar-sesion')
  async iniciarSesion(
    @Body() dto: InicioSesionDto,
    @Req() solicitud: Request,
    @Res({ passthrough: true }) respuesta: Response,
  ) {
    const resultado = await this.autenticacionService.iniciarSesion(dto);
    await this.sesionesService.crear(solicitud, respuesta, resultado.usuario);
    return resultado;
  }

  @Get('mi-perfil')
  @UseGuards(GuardiaSesion)
  async obtenerMiPerfil(@Solicitante() solicitante: SolicitanteAutenticado) {
    return this.autenticacionService.obtenerPerfil(solicitante.sub);
  }
}
