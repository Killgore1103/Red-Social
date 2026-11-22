import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'rolUsuario', standalone: true })
export class RolUsuarioPipe implements PipeTransform {
  transform(perfil: string): string {
    return perfil === 'administrador' ? 'Administrador' : 'Usuario';
  }
}
