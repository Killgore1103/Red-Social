import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { provideRouter, Router } from '@angular/router';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { sesionInterceptor } from './autenticacion/sesion.interceptor';
import { cargaInterceptor } from './compartidos/carga.interceptor';
import { SesionService } from './autenticacion/sesion.service';
import { API_BASE_URL } from './config/api';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(withInterceptors([cargaInterceptor, sesionInterceptor])), provideHttpClientTesting()],
    }).compileComponents();
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => { TestBed.inject(HttpTestingController).verify(); TestBed.inject(SesionService).limpiar(); });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('muestra la marca y la navegación de la aplicación', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-spinner')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-spinner.pantalla-completa')?.textContent).toContain('Comprobando tu sesión');
    TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/autenticacion/autorizar`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-name')?.textContent).toBe('Terminal');
    expect(compiled.querySelector('a[href="/registro"]')).not.toBeNull();
    expect(compiled.querySelector('a[href="/publicaciones"]')).toBeNull();
    expect(compiled.querySelector('a[href="/mi-perfil"]')).toBeNull();
    expect(compiled.querySelector('app-spinner')).toBeNull();
    expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
  });

  it('recupera la sesión al recargar, oculta login/registro y permite cerrar sesión', () => {
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-spinner.pantalla-completa')).not.toBeNull();
    http.expectOne(`${API_BASE_URL}/autenticacion/autorizar`).flush({ venceEn: Date.now() + 900000 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-spinner')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/registro"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/iniciar-sesion"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/publicaciones"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/mi-perfil"]')).not.toBeNull();
    fixture.nativeElement.querySelector('.cerrar-sesion').click();
    const cierre = http.expectOne(`${API_BASE_URL}/autenticacion/cerrar-sesion`);
    expect(cierre.request.withCredentials).toBe(true);
    cierre.flush({ mensaje: 'Sesión cerrada.' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.cerrar-sesion')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/publicaciones"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/mi-perfil"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/registro"]')).not.toBeNull();
    expect(TestBed.inject(SesionService).activa()).toBe(false);
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith('/iniciar-sesion', { replaceUrl: true });
  });

  it.each([200, 401])('muestra la validación del login y retira el spinner al responder %s', (estado) => {
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(`${API_BASE_URL}/autenticacion/autorizar`).flush({}, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    TestBed.inject(HttpClient).post(`${API_BASE_URL}/autenticacion/iniciar-sesion`, {}).subscribe({ error: () => {} });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-spinner.pantalla-completa')?.textContent).toContain('Validando credenciales');
    const peticion = http.expectOne(`${API_BASE_URL}/autenticacion/iniciar-sesion`);
    peticion.flush(estado === 200 ? { venceEn: Date.now() + 900000 } : {}, { status: estado, statusText: estado === 200 ? 'OK' : 'Unauthorized' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-spinner')).toBeNull();
  });
});
