import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { Solicitante } from './decorador-solicitante.js';
import { GuardiaJwt } from './guardia-jwt.js';
import { AutenticacionService } from './autenticacion.service.js';
import type { SolicitanteAutenticado } from './solicitante.interface.js';

@Controller('autenticacion')
export class AutenticacionController {
  constructor(private readonly autenticacionService: AutenticacionService) {}

  @Post('registro')
  async registrar(@Body() dto: RegistroDto) {
    return this.autenticacionService.registrar(dto);
  }

  @Post('iniciar-sesion')
  async iniciarSesion(@Body() dto: InicioSesionDto) {
    return this.autenticacionService.iniciarSesion(dto);
  }

  @Get('mi-perfil')
  @UseGuards(GuardiaJwt)
  async obtenerMiPerfil(@Solicitante() solicitante: SolicitanteAutenticado) {
    return this.autenticacionService.obtenerPerfil(solicitante.sub);
  }
}
