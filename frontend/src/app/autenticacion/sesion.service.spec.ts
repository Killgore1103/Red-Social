import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { SesionService } from './sesion.service';
import { sesionInterceptor } from './sesion.interceptor';
import { API_BASE_URL } from '../config/api';

describe('Sesión y renovación', () => {
  let sesion: SesionService;
  let http: HttpTestingController;
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withInterceptors([sesionInterceptor])), provideHttpClientTesting()] });
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    sesion = TestBed.inject(SesionService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { http.verify(); sesion.limpiar(); vi.useRealTimers(); });

  it('avisa un minuto antes y vuelve al login a los 15 aunque se cierre el aviso', () => {
    sesion.programar(Date.now() + 15 * 60 * 1000);
    vi.advanceTimersByTime(14 * 60 * 1000 - 1);
    expect(sesion.mostrarAviso()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(sesion.mostrarAviso()).toBe(true);
    sesion.continuar();
    vi.advanceTimersByTime(60 * 1000);
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith('/iniciar-sesion', { replaceUrl: true });
  });

  it('respeta el tiempo restante al recuperar una sesión después de recargar', () => {
    sesion.programar(Date.now() + 30 * 1000);
    vi.advanceTimersByTime(0);
    expect(sesion.mostrarAviso()).toBe(true);
    vi.advanceTimersByTime(30 * 1000);
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalled();
  });

  it('finaliza al minuto si el backend comunica ese vencimiento, sin extenderlo al repetir una consulta', () => {
    const venceEn = Date.now() + 60 * 1000;
    sesion.programar(venceEn);
    vi.advanceTimersByTime(30 * 1000);
    sesion.programar(venceEn);
    vi.advanceTimersByTime(30 * 1000 - 1);
    expect(sesion.activa()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(sesion.activa()).toBe(false);
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith('/iniciar-sesion', { replaceUrl: true });
  });

  it('renueva mediante cookie y reemplaza el contador anterior', () => {
    sesion.programar(Date.now() + 15 * 60 * 1000);
    vi.advanceTimersByTime(14 * 60 * 1000);
    sesion.extender();
    const peticion = http.expectOne(`${API_BASE_URL}/autenticacion/refrescar`);
    expect(peticion.request.withCredentials).toBe(true);
    peticion.flush({ venceEn: Date.now() + 15 * 60 * 1000 });
    expect(sesion.mostrarAviso()).toBe(false);
    vi.advanceTimersByTime(60 * 1000);
    expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
    vi.advanceTimersByTime(13 * 60 * 1000);
    expect(sesion.mostrarAviso()).toBe(true);
  });

  it.each(['publicaciones', 'autenticacion/iniciar-sesion'])('gestiona el 401 de %s sin ocultar el error del login', (ruta) => {
    TestBed.inject(HttpClient).post(`${API_BASE_URL}/${ruta}`, {}).subscribe({ error: () => {} });
    http.expectOne(`${API_BASE_URL}/${ruta}`).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledTimes(ruta === 'publicaciones' ? 1 : 0);
  });

  it('crear un usuario común no cambia el rol de la sesión administrativa', () => {
    sesion.programar(Date.now() + 900000);
    sesion.esAdministrador.set(true);
    TestBed.inject(HttpClient).post(`${API_BASE_URL}/usuarios`, {}).subscribe();
    http.expectOne(`${API_BASE_URL}/usuarios`).flush({ usuario: { perfil: 'usuario' } });
    expect(sesion.activa()).toBe(true);
    expect(sesion.esAdministrador()).toBe(true);
  });
});
