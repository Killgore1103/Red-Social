import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { CargandoComponent } from './cargando.component';
import { API_BASE_URL } from '../config/api';

describe('Pantalla inicial de sesión', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CargandoComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it.each([200, 401])('muestra el spinner y navega según la respuesta %s', (estado) => {
    const fixture = TestBed.createComponent(CargandoComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.spinner')).not.toBeNull();
    const peticion = TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/autenticacion/autorizar`);
    expect(peticion.request.method).toBe('POST');
    peticion.flush({}, { status: estado, statusText: estado === 200 ? 'OK' : 'Unauthorized' });
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith(
      estado === 200 ? '/publicaciones' : '/iniciar-sesion', { replaceUrl: true },
    );
  });

  it('permite reintentar un fallo del servidor sin tratarlo como sesión inválida', () => {
    const fixture = TestBed.createComponent(CargandoComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_BASE_URL}/autenticacion/autorizar`).flush({}, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('button').textContent).toContain('Reintentar');
    fixture.nativeElement.querySelector('button').click();
    http.expectOne(`${API_BASE_URL}/autenticacion/autorizar`).flush({});
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith('/publicaciones', { replaceUrl: true });
  });
});
