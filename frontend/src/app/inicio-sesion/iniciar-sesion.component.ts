import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { API_BASE_URL } from '../config/api';
import { validarTexto } from '../validadores/texto';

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
  private readonly cdr = inject(ChangeDetectorRef);

  readonly formularioInicioSesion = this.fb.nonNullable.group({
    identificador: ['', validarTexto(1)],
    contrasena: ['', [Validators.required, validarFortalezaContrasena]]
  });

  mensajeEstado = '';
  guardando = false;

  ingresarComo(perfil: 'usuario' | 'administrador'): void {
    if (this.guardando) return;
    this.formularioInicioSesion.setValue({
      identificador: perfil === 'administrador' ? 'admin@admin.com' : 'gonzalito@gmail.com',
      contrasena: 'CONTRASEÑA1',
    });
    this.onSubmit();
  }

  onSubmit(): void {
    if (this.guardando) return;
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

    this.guardando = true;
    this.mensajeEstado = '';
    this.http.post<{ mensaje: string }>(`${API_BASE_URL}/autenticacion/iniciar-sesion`, payload).subscribe({
      next: (respuesta) => {
        this.guardando = false;
        this.mensajeEstado = respuesta.mensaje || 'Inicio de sesión exitoso.';
        this.router.navigateByUrl('/publicaciones');
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;
        const mensaje = error.error?.message;
        this.mensajeEstado = error.status === 401 ? 'Correo, usuario o contraseña inválidos.'
          : [400, 403].includes(error.status) && mensaje ? (Array.isArray(mensaje) ? mensaje.join(' ') : mensaje)
          : 'No se pudo conectar con el servidor. Intentá nuevamente.';
        this.cdr.markForCheck();
      }
    });
  }
}
