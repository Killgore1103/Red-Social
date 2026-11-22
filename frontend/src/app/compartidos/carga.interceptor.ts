import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, finalize } from 'rxjs';
import { CargaService } from './carga.service';

export const cargaInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  const carga = inject(CargaService);
  const validacion = /\/autenticacion\/(iniciar-sesion|autorizar)$/.test(solicitud.url);
  return defer(() => {
    carga.iniciar(validacion);
    return siguiente(solicitud).pipe(finalize(() => carga.terminar(validacion)));
  });
};
