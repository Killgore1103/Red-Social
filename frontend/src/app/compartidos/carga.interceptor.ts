import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, finalize } from 'rxjs';
import { CargaService } from './carga.service';

export const cargaInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  const carga = inject(CargaService);
  return defer(() => {
    carga.iniciar();
    return siguiente(solicitud).pipe(finalize(() => carga.terminar()));
  });
};
