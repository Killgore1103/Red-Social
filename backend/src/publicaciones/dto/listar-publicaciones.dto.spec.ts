import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListarPublicacionesDto } from './listar-publicaciones.dto.js';

describe('Ordenamiento de publicaciones', () => {
  it('usa fecha cuando la consulta no especifica orden', async () => {
    const consulta = plainToInstance(ListarPublicacionesDto, {});
    expect(consulta.orden).toBe('fecha');
    expect(await validate(consulta)).toHaveLength(0);
  });

  it.each(['fecha', 'likes'])('acepta el orden %s', async (orden) => {
    expect(await validate(plainToInstance(ListarPublicacionesDto, { orden }))).toHaveLength(0);
  });

  it.each(['otro', '', ['likes', 'fecha']])('rechaza un orden inválido: %j', async (orden) => {
    const errores = await validate(plainToInstance(ListarPublicacionesDto, { orden }));
    expect(errores.some((error) => error.property === 'orden')).toBe(true);
  });

  it('convierte los parámetros numéricos de la URL y aplica límites predeterminados', async () => {
    const predeterminada = plainToInstance(ListarPublicacionesDto, {});
    expect(predeterminada).toMatchObject({ offset: 0, limit: 10 });
    const consulta = plainToInstance(ListarPublicacionesDto, { offset: '10', limit: '3' });
    expect(consulta).toMatchObject({ offset: 10, limit: 3 });
    expect(await validate(consulta)).toHaveLength(0);
  });

  it.each([
    { offset: '-1' }, { offset: '1.5' }, { offset: '' }, { offset: ['0', '10'] },
    { limit: '0' }, { limit: '51' }, { limit: 'abc' }, { autorId: 'inválido' },
  ])('rechaza una paginación o filtro inválido: %j', async (parametros) => {
    expect((await validate(plainToInstance(ListarPublicacionesDto, parametros))).length).toBeGreaterThan(0);
  });
});
