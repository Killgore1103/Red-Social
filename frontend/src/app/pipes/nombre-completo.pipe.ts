import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'nombreCompleto', standalone: true })
export class NombreCompletoPipe implements PipeTransform {
  transform(usuario: { nombre: string; apellido?: string }): string {
    return [usuario.nombre.trim(), usuario.apellido?.trim()].filter(Boolean).join(' ');
  }
}
