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

  it.each([true, false])('confirma el cambio del usuario habilitado=%s y recarga el listado', habilitado => {
    const componente = TestBed.createComponent(UsuariosComponent).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    componente.usuarioSeleccionado = { id: '1', nombre: 'Ana', apellido: 'Pérez', nombreUsuario: 'ana', email: 'ana@ejemplo.com', perfil: 'usuario', habilitado };
    componente.confirmarEstado();
    componente.confirmarEstado();
    const peticion = http.expectOne(`${API_BASE_URL}/usuarios/1${habilitado ? '' : '/habilitar'}`);
    expect(peticion.request.method).toBe(habilitado ? 'DELETE' : 'POST');
    peticion.flush({ habilitado: !habilitado });
    http.expectOne(`${API_BASE_URL}/usuarios`).flush([]);
    expect(componente.usuarioSeleccionado).toBeNull();
    expect(componente.cambiandoEstado).toBe(false);
    expect(componente.mensaje).toBe(habilitado ? 'Usuario deshabilitado.' : 'Usuario habilitado.');
  });

  it('permite reintentar si falla el cambio de estado', () => {
    const componente = TestBed.createComponent(UsuariosComponent).componentInstance;
    componente.usuarioSeleccionado = { id: '1', nombre: 'Ana', apellido: 'Pérez', nombreUsuario: 'ana', email: 'ana@ejemplo.com', perfil: 'usuario', habilitado: true };
    componente.confirmarEstado();
    TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/usuarios/1`).flush({}, { status: 500, statusText: 'Error' });
    expect(componente.errorEstado).toContain('No se pudo');
    expect(componente.usuarioSeleccionado?.habilitado).toBe(true);
    expect(componente.cambiandoEstado).toBe(false);
  });
});
