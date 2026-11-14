import { validate } from 'class-validator';
import { AutenticacionService } from './autenticacion.service.js';
import { RegistroDto } from './dto/registro.dto.js';

const datos = {
  nombre: 'Ana',
  apellido: 'Pérez',
  fechaNacimiento: '2004-03-11',
  biografia: 'Me gusta programar.',
  nombreUsuario: 'ana.perez',
  email: 'ana@ejemplo.com',
  contrasena: 'Contrasena123',
};

describe('Datos personales del registro', () => {
  it.each([
    { apellido: undefined },
    { apellido: '   ' },
    { fechaNacimiento: '2004-02-30' },
    { fechaNacimiento: undefined },
    { biografia: '   ' },
    { biografia: 'a'.repeat(161) },
  ])('rechaza datos personales inválidos: %j', async (cambio) => {
    const dto = Object.assign(new RegistroDto(), datos, cambio);
    expect((await validate(dto)).length).toBeGreaterThan(0);
  });

  it.each(['usuario', 'administrador'] as const)('conserva los datos y el perfil %s en registro, login y perfil sin devolver la contraseña', async (perfilElegido) => {
    let guardado: Record<string, any> | undefined;
    const modelo = {
      findOne: () => ({ exec: async () => guardado ?? null }),
      create: async (usuario: Record<string, any>) => {
        const documento = { ...usuario, _id: 'usuario-1' };
        guardado = { ...documento, toObject: () => documento };
        return guardado;
      },
      findById: () => ({ exec: async () => guardado }),
    };
    const servicio = new AutenticacionService(modelo as any);
    const dto = Object.assign(new RegistroDto(), datos, { perfil: perfilElegido });
    expect(await validate(dto)).toHaveLength(0);

    const registro = await servicio.registrar(dto);
    const login = await servicio.iniciarSesion({ email: datos.email, contrasena: datos.contrasena });
    const perfil = await servicio.obtenerPerfil('usuario-1');
    for (const usuario of [registro.usuario, login.usuario, perfil]) {
      expect(usuario).toMatchObject({
        nombre: datos.nombre,
        apellido: datos.apellido,
        fechaNacimiento: datos.fechaNacimiento,
        biografia: datos.biografia,
        perfil: perfilElegido,
      });
      expect(usuario).not.toHaveProperty('contrasena');
    }
    expect(guardado?.contrasena).not.toBe(datos.contrasena);
  });
});
