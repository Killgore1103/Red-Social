import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CargaService } from './carga.service';
import { cargaInterceptor } from './carga.interceptor';

describe('Spinner HTTP compartido', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([cargaInterceptor])), provideHttpClientTesting()] }));
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('permanece mientras haya peticiones y termina aunque una falle', () => {
    const http = TestBed.inject(HttpClient);
    const control = TestBed.inject(HttpTestingController);
    const carga = TestBed.inject(CargaService);
    http.get('/perfil').subscribe();
    http.post('/login', {}).subscribe({ error: () => {} });
    expect(carga.cargando()).toBe(true);
    control.expectOne('/login').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(carga.cargando()).toBe(true);
    control.expectOne('/perfil').flush({});
    expect(carga.cargando()).toBe(false);
  });

  it('se oculta al cancelar la petición', () => {
    const peticion = TestBed.inject(HttpClient).get('/publicaciones').subscribe();
    TestBed.inject(HttpTestingController).expectOne('/publicaciones');
    peticion.unsubscribe();
    expect(TestBed.inject(CargaService).cargando()).toBe(false);
  });
});
