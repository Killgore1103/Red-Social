import { validate } from 'class-validator';
import { model } from 'mongoose';
import { RegistroDto } from './dto/registro.dto.js';
import { UsuarioSchema } from './usuario.schema.js';
import { AutenticacionService } from './autenticacion.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';

describe('Perfil de usuario', () => {
  const UsuarioPrueba = model('UsuarioPerfilPrueba', UsuarioSchema);

  it('asigna usuario por defecto y permite administrador como valor del modelo', () => {
    const usuario = new UsuarioPrueba();
    expect(usuario.perfil).toBe('usuario');
    usuario.perfil = 'administrador';
    expect(usuario.validateSync()?.errors.perfil).toBeUndefined();
    usuario.set('perfil', 'otro');
    expect(usuario.validateSync()?.errors.perfil).toBeDefined();
  });

  it.each(['usuario', 'administrador', 'otro', null])('valida el perfil de registro %s', async (perfil) => {
    const dto = Object.assign(new RegistroDto(), { perfil });
    const errores = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });
    expect(errores.some((error) => error.property === 'perfil')).toBe(!['usuario', 'administrador'].includes(perfil as string));
  });

  it.each([undefined, 'usuario', 'administrador'])('devuelve el perfil %s en ambas consultas de usuario', async (perfil) => {
    const documento = { _id: 'usuario-1', nombre: 'Ana', email: 'ana@ejemplo.com', perfil };
    const modelo = {
      findById: () => ({ exec: async () => ({ toObject: () => documento }) }),
    };
    const autenticacion = new AutenticacionService(modelo as any);
    const usuarios = new UsuariosService(modelo as any);
    expect((await autenticacion.obtenerPerfil('usuario-1')).perfil).toBe(perfil ?? 'usuario');
    expect((await usuarios.obtenerPorId('usuario-1')).perfil).toBe(perfil ?? 'usuario');
  });
});
