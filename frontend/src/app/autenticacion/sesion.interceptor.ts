import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';
import { API_BASE_URL } from '../config/api';
import { SesionService } from './sesion.service';

export const sesionInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  if (!solicitud.url.startsWith(`${API_BASE_URL}/`)) return siguiente(solicitud);
  const sesion = inject(SesionService);
  const ingreso = solicitud.url.endsWith('/iniciar-sesion') || solicitud.url.endsWith('/registro');
  const comprobacion = solicitud.url.endsWith('/autorizar');
  return siguiente(solicitud.clone({ withCredentials: true })).pipe(
    tap((evento) => {
      if (evento instanceof HttpResponse) {
        const venceEn = (evento.body as { venceEn?: number } | null)?.venceEn;
        if (typeof venceEn === 'number') sesion.programar(venceEn);
        const datos = evento.body as { perfil?: string; usuario?: { perfil?: string } } | null;
        const perfil = datos?.perfil ?? datos?.usuario?.perfil;
        if (perfil && typeof venceEn === 'number') sesion.esAdministrador.set(perfil === 'administrador');
      }
    }),
    catchError((error) => {
      if (error.status === 401 && !ingreso && !comprobacion) sesion.finalizar();
      return throwError(() => error);
    }),
  );
};
