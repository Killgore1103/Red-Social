import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UsuariosComponent } from './usuarios.component';
import { API_BASE_URL } from '../config/api';

describe('Listado de usuarios', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [UsuariosComponent], providers: [provideHttpClient(), provideHttpClientTesting()] }));
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('muestra las cuentas y su rol al terminar la carga', async () => {
    const fixture = TestBed.createComponent(UsuariosComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Consultando archivo');
    TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/usuarios`).flush([
      { id: '1', nombre: 'Ana', apellido: 'Pérez', nombreUsuario: 'ana', email: 'ana@ejemplo.com', perfil: 'administrador' },
    ]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('@ana');
    expect(fixture.nativeElement.querySelector('.role').textContent).toContain('Administrador');
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
  });

  it('permite reintentar un error y muestra el listado vacío', async () => {
    const fixture = TestBed.createComponent(UsuariosComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_BASE_URL}/usuarios`).flush({}, { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    fixture.nativeElement.querySelector('[role="alert"] button').click();
    http.expectOne(`${API_BASE_URL}/usuarios`).flush([]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('No hay usuarios');
  });
});
