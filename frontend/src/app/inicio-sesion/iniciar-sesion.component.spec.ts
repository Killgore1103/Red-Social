import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { IniciarSesionComponent } from './iniciar-sesion.component';
import { API_BASE_URL } from '../config/api';

it('informa que la cuenta está deshabilitada cuando el servidor rechaza el login', () => {
  TestBed.configureTestingModule({ imports: [IniciarSesionComponent], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
  const componente = TestBed.createComponent(IniciarSesionComponent).componentInstance;
  componente.formularioInicioSesion.setValue({ identificador: 'ana', contrasena: 'Clave1234' });
  componente.onSubmit();
  const http = TestBed.inject(HttpTestingController);
  http.expectOne(`${API_BASE_URL}/autenticacion/iniciar-sesion`).flush({ message: 'Tu cuenta está deshabilitada. Contactá a un administrador.' }, { status: 403, statusText: 'Forbidden' });
  expect(componente.mensajeEstado).toContain('Tu cuenta está deshabilitada');
  expect(componente.guardando).toBe(false);
  http.verify();
});
