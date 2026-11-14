import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CrearPublicacionDto } from './crear-publicacion.dto.js';
import { EditarPublicacionDto } from './editar-publicacion.dto.js';
import { RegistroDto } from '../../autenticacion/dto/registro.dto.js';
import { InicioSesionDto } from '../../autenticacion/dto/inicio-sesion.dto.js';

describe('Validaciones de formularios en la API', () => {
  it.each([
    { titulo: 'Título' },
    { titulo: '   ', contenido: 'Contenido de prueba' },
    { titulo: 'Título', contenido: '          ' },
    { titulo: 'Título', mensaje: 'corto' },
    { titulo: 'Título', cuerpo: 'x'.repeat(501) },
  ])('rechaza publicaciones inválidas: %j', async (datos) => {
    expect((await validate(plainToInstance(CrearPublicacionDto, datos))).length).toBeGreaterThan(0);
  });

  it.each(['contenido', 'cuerpo', 'mensaje'])('admite el mensaje mediante %s y recorta espacios', async (campo) => {
    const dto = plainToInstance(CrearPublicacionDto, { titulo: '  Título  ', [campo]: '  Contenido de prueba  ' });
    expect(await validate(dto)).toHaveLength(0);
    expect(dto.titulo).toBe('Título');
    expect((dto as any)[campo]).toBe('Contenido de prueba');
  });

  it('rechaza una edición que intenta vaciar el mensaje', async () => {
    expect((await validate(plainToInstance(EditarPublicacionDto, { contenido: '           ' }))).length).toBeGreaterThan(0);
  });

  it('rechaza nombres de registro compuestos solo por espacios', async () => {
    const errores = await validate(plainToInstance(RegistroDto, { nombre: '    ' }));
    expect(errores.some((error) => error.property === 'nombre')).toBe(true);
  });

  it.each([{}, { email: 'inválido' }, { nombreUsuario: 'ab' }])('exige un identificador válido en login: %j', async (datos) => {
    expect((await validate(plainToInstance(InicioSesionDto, { ...datos, contrasena: 'Clave1234' }))).length).toBeGreaterThan(0);
  });

  it.each([{ email: 'ana@ejemplo.com' }, { nombreUsuario: 'ana' }])('admite login por correo o usuario: %j', async (datos) => {
    expect(await validate(plainToInstance(InicioSesionDto, { ...datos, contrasena: 'Clave1234' }))).toHaveLength(0);
  });
});
