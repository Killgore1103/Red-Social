import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PerfilComponent } from './perfil.component';
import { API_BASE_URL } from '../config/api';

describe('Edición de perfil', () => {
  const perfil = { id: '1', nombre: 'Ana', apellido: 'Pérez', nombreUsuario: 'ana', email: 'ana@ejemplo.com', fechaNacimiento: '2000-01-02', biografia: 'Mi biografía', imagenPerfil: null };
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PerfilComponent], providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  function iniciar() {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    http.expectOne(`${API_BASE_URL}/autenticacion/mi-perfil`).flush(perfil);
    http.expectOne(p => p.url === `${API_BASE_URL}/publicaciones`).flush({ publicaciones: [] });
    fixture.detectChanges();
    return fixture;
  }

  it('precarga los datos y cancelar conserva el perfil sin enviar cambios', async () => {
    const fixture = iniciar();
    const componente = fixture.componentInstance;
    fixture.nativeElement.querySelector('.profile-identity button').click();
    await fixture.whenStable();
    expect(componente.formularioPerfil.getRawValue()).toMatchObject({ nombre: 'Ana', apellido: 'Pérez', fechaNacimiento: '2000-01-02' });
    componente.formularioPerfil.controls.nombre.setValue('Cambio sin guardar');
    fixture.detectChanges();
    const cancelar = [...fixture.nativeElement.querySelectorAll('button')].find((boton: any) => boton.textContent.trim() === 'Cancelar') as HTMLButtonElement;
    cancelar.click();
    await fixture.whenStable();
    expect(componente.editando).toBe(false);
    expect(componente.usuario.nombre).toBe('Ana Pérez');
    http.expectNone(`${API_BASE_URL}/usuarios/mi-perfil`);
    componente.editarPerfil();
    expect(componente.formularioPerfil.controls.nombre.value).toBe('Ana');
  });

  it('no envía un formulario inválido y permite reintentar ante un conflicto', () => {
    const componente = iniciar().componentInstance;
    componente.editarPerfil();
    componente.formularioPerfil.controls.nombre.setValue(' ');
    componente.guardarPerfil();
    http.expectNone(`${API_BASE_URL}/usuarios/mi-perfil`);
    componente.formularioPerfil.controls.nombre.setValue('Ana');
    componente.guardarPerfil();
    http.expectOne(`${API_BASE_URL}/usuarios/mi-perfil`).flush({ message: 'El correo ya está en uso.' }, { status: 409, statusText: 'Conflict' });
    expect(componente.errorEdicion).toBe('El correo ya está en uso.');
    expect(componente.editando).toBe(true);
    expect(componente.guardandoPerfil).toBe(false);
  });

  it('guarda y muestra el perfil actualizado sin repetir el envío', () => {
    const componente = iniciar().componentInstance;
    componente.editarPerfil();
    componente.formularioPerfil.controls.nombre.setValue('Ana María');
    componente.guardarPerfil();
    componente.guardarPerfil();
    const peticion = http.expectOne(`${API_BASE_URL}/usuarios/mi-perfil`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).not.toHaveProperty('id');
    peticion.flush({ ...perfil, nombre: 'Ana María' });
    http.expectOne(p => p.url === `${API_BASE_URL}/publicaciones`).flush({ publicaciones: [] });
    expect(componente.usuario.nombre).toBe('Ana María Pérez');
    expect(componente.editando).toBe(false);
    expect(componente.mensajePerfil).toBe('Perfil actualizado.');
  });
});
