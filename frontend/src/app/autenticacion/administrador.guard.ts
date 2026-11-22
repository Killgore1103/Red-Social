import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { API_BASE_URL } from '../config/api';

export const administradorGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(HttpClient).post<{ perfil: string }>(`${API_BASE_URL}/autenticacion/autorizar`, {}).pipe(
    map(usuario => usuario.perfil === 'administrador' ? true : router.createUrlTree(['/publicaciones'])),
    catchError(() => of(router.createUrlTree(['/iniciar-sesion']))),
  );
};
