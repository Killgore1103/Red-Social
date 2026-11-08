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
});
