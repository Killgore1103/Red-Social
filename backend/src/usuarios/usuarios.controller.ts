import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaJwt } from '../autenticacion/guardia-jwt.js';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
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
}
