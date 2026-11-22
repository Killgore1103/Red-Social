import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RegistroComponent } from './registro.component';
import { API_BASE_URL } from '../config/api';

describe('Mensajes y reintentos del registro', () => {
  let componente: RegistroComponent;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RegistroComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    componente = TestBed.createComponent(RegistroComponent).componentInstance;
    http = TestBed.inject(HttpTestingController);
    componente.formularioRegistro.setValue({
      nombre: 'Ana', apellido: 'Pérez', correo: 'ana@ejemplo.com', nombreUsuario: 'ana',
      fechaNacimiento: '2004-03-11', biografia: 'Me gusta programar.',
      perfil: 'usuario',
      contrasena: 'Clave1234', repetirContrasena: 'Clave1234',
    });
  });

  afterEach(() => http.verify());

  it('envía el perfil administrador seleccionado al registrar', () => {
    expect(componente.formularioRegistro.controls.perfil.value).toBe('usuario');
    componente.formularioRegistro.controls.perfil.setValue('administrador');
    componente.onSubmit();
    const peticion = http.expectOne(`${API_BASE_URL}/autenticacion/registro`);
    expect(peticion.request.body.perfil).toBe('administrador');
    peticion.flush({ mensaje: 'Cuenta creada.' });
  });

  it('muestra el conflicto del backend conservando lo ingresado', () => {
    componente.onSubmit();
    http.expectOne(`${API_BASE_URL}/autenticacion/registro`).flush({ message: 'Ya existe un usuario con ese email.' }, { status: 409, statusText: 'Conflict' });
    expect(componente.mensajeEstado).toBe('Ya existe un usuario con ese email.');
    expect(componente.formularioRegistro.controls.nombre.value).toBe('Ana');
    expect(componente.guardando).toBe(false);
  });

  it('rechaza campos compuestos solo por espacios antes de llamar al servidor', () => {
    componente.formularioRegistro.controls.nombre.setValue('   ');
    componente.onSubmit();
    expect(componente.errorCampo('nombre')).toBe('El nombre es obligatorio.');
    http.expectNone(`${API_BASE_URL}/autenticacion/registro`);
  });

  it('reintenta la foto sin volver a registrar una cuenta ya creada', () => {
    componente.imagenPerfilSeleccionada = new File(['imagen'], 'foto.png', { type: 'image/png' });
    componente.onSubmit();
    componente.onSubmit(); // El segundo clic no duplica el registro.
    http.expectOne(`${API_BASE_URL}/autenticacion/registro`).flush({ mensaje: 'Cuenta creada.' });
    http.expectOne(`${API_BASE_URL}/usuarios/mi-perfil/imagen`).flush({ message: 'Imagen inválida.' }, { status: 400, statusText: 'Bad Request' });
    expect(componente.cuentaCreada).toBe(true);
    expect(componente.mensajeEstado).toContain('Imagen inválida.');
    componente.onSubmit();
    http.expectNone(`${API_BASE_URL}/autenticacion/registro`);
    http.expectOne(`${API_BASE_URL}/usuarios/mi-perfil/imagen`).flush({});
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith('/mi-perfil');
  });

  it('en modo administrativo envía datos y foto a usuarios sin cambiar de pantalla', () => {
    componente.administrativo = true;
    componente.formularioRegistro.controls.perfil.setValue('administrador');
    componente.imagenPerfilSeleccionada = new File(['imagen'], 'foto.png', { type: 'image/png' });
    const creado = vi.spyOn(componente.usuarioCreado, 'emit');
    componente.onSubmit();
    componente.onSubmit();
    const peticion = http.expectOne(`${API_BASE_URL}/usuarios`);
    const datos = peticion.request.body as FormData;
    expect(datos.get('perfil')).toBe('administrador');
    expect(datos.get('email')).toBe('ana@ejemplo.com');
    expect(datos.has('repetirContrasena')).toBe(false);
    expect(datos.get('imagen')).toBeInstanceOf(File);
    peticion.flush({ mensaje: 'Usuario creado.', usuario: { perfil: 'administrador' } });
    expect(creado).toHaveBeenCalledOnce();
    expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
    http.expectNone(`${API_BASE_URL}/usuarios/mi-perfil/imagen`);
  });

  it('conserva los datos al rechazar un usuario duplicado desde el dashboard', () => {
    componente.administrativo = true;
    componente.onSubmit();
    http.expectOne(`${API_BASE_URL}/usuarios`).flush({ message: 'Usuario duplicado.' }, { status: 409, statusText: 'Conflict' });
    expect(componente.formularioRegistro.controls.nombre.value).toBe('Ana');
    expect(componente.guardando).toBe(false);
    expect(componente.mensajeEstado).toBe('Usuario duplicado.');
  });
});
