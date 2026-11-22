import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { administradorGuard } from './administrador.guard';
import { API_BASE_URL } from '../config/api';

describe('Acceso al dashboard administrativo', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] }));
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it.each(['administrador', 'usuario', 'sin-sesion'])('comprueba el acceso de %s contra el servidor', perfil => {
    let resultado: boolean | UrlTree | undefined;
    const comprobacion = TestBed.runInInjectionContext(() => administradorGuard({} as any, {} as any)) as Observable<boolean | UrlTree>;
    comprobacion.subscribe(valor => resultado = valor);
    const peticion = TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/autenticacion/autorizar`);
    if (perfil === 'sin-sesion') peticion.flush({}, { status: 401, statusText: 'Unauthorized' });
    else peticion.flush({ perfil });
    if (perfil === 'administrador') expect(resultado).toBe(true);
    else expect(TestBed.inject(Router).serializeUrl(resultado as UrlTree)).toBe(perfil === 'usuario' ? '/publicaciones' : '/iniciar-sesion');
  });
});
