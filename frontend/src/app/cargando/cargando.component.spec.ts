import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { CargandoComponent } from './cargando.component';
import { API_BASE_URL } from '../config/api';

describe('Comprobación inicial', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [CargandoComponent], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it.each([200, 401, 500])('muestra spinner y maneja la respuesta %s', (estado) => {
    const fixture = TestBed.createComponent(CargandoComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.spinner')).not.toBeNull();
    TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/autenticacion/autorizar`)
      .flush({}, { status: estado, statusText: 'Respuesta' });
    fixture.detectChanges();
    if (estado === 500) {
      expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
      fixture.nativeElement.querySelector('button').click();
      TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/autenticacion/autorizar`).flush({});
    } else {
      expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith(estado === 200 ? '/publicaciones' : '/iniciar-sesion', { replaceUrl: true });
    }
  });
});
