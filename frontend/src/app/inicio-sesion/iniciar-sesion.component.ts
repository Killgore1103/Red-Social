import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { API_BASE_URL } from '../config/api';

function validarFortalezaContrasena(control: { value: string }) {
  const valor = control.value ?? '';
  const tieneLongitudMinima = valor.length >= 8;
  const tieneMayuscula = /[A-Z]/.test(valor);
  const tieneNumero = /\d/.test(valor);

  return tieneLongitudMinima && tieneMayuscula && tieneNumero ? null : { fortalezaContrasena: true };
}

@Component({
  selector: 'app-iniciar-sesion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './iniciar-sesion.component.html',
  styleUrl: './iniciar-sesion.component.scss'
})
export class IniciarSesionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly formularioInicioSesion = this.fb.nonNullable.group({
    identificador: ['', Validators.required],
    contrasena: ['', [Validators.required, validarFortalezaContrasena]]
  });

  mensajeEstado = '';

  onSubmit(): void {
    this.formularioInicioSesion.markAllAsTouched();

    if (this.formularioInicioSesion.invalid) {
      this.mensajeEstado = 'Completá los campos correctamente para continuar.';
      return;
    }

    const datos = this.formularioInicioSesion.getRawValue();
    const identificador = datos.identificador.trim();
    const payload = identificador.includes('@')
      ? { email: identificador, contrasena: datos.contrasena }
      : { nombreUsuario: identificador, contrasena: datos.contrasena };

    this.http.post<{ token: string; mensaje: string }>(`${API_BASE_URL}/autenticacion/iniciar-sesion`, payload).subscribe({
      next: (respuesta) => {
        localStorage.setItem('tokenRedSocial', respuesta.token);
        this.mensajeEstado = respuesta.mensaje || 'Inicio de sesión exitoso.';
        this.router.navigateByUrl('/publicaciones');
      },
      error: () => {
        this.mensajeEstado = 'Email o contraseña inválidos.';
      }
    });
  }
}
