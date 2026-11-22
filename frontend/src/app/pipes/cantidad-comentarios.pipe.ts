import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'cantidadComentarios', standalone: true })
export class CantidadComentariosPipe implements PipeTransform {
  transform(cantidad: number): string {
    if (cantidad === 0) return 'Sin comentarios';
    return cantidad === 1 ? '1 comentario' : `${cantidad} comentarios`;
  }
}
