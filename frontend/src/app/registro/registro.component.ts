import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { API_BASE_URL } from '../config/api';

function validarFortalezaContrasena(control: AbstractControl) {
  const valor = control.value ?? '';
  const esValida = valor.length >= 8 && /[A-Z]/.test(valor) && /\d/.test(valor);
  return esValida ? null : { fortalezaContrasena: true };
}

function coincidirContrasenas(group: AbstractControl) {
  const contrasena = group.get('contrasena')?.value ?? '';
  const repetirContrasena = group.get('repetirContrasena')?.value ?? '';

  return contrasena === repetirContrasena ? null : { contrasenasNoCoinciden: true };
}

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.scss'
})
export class RegistroComponent {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly formularioRegistro = this.fb.nonNullable.group(
    {
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      nombreUsuario: ['', [Validators.required, Validators.minLength(3)]],
      fechaNacimiento: ['', Validators.required],
      biografia: ['', [Validators.required, Validators.maxLength(160)]],
      contrasena: ['', [Validators.required, validarFortalezaContrasena]],
      repetirContrasena: ['', Validators.required],
      imagenPerfil: ['']
    },
    { validators: coincidirContrasenas }
  );

  mensajeEstado = '';
  imagenPerfilSeleccionada: File | null = null;

  onImagenSeleccionada(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.imagenPerfilSeleccionada = input.files?.[0] ?? null;
  }

  private subirFotoPerfil(token: string): void {
    if (!this.imagenPerfilSeleccionada) {
      this.router.navigateByUrl('/mi-perfil');
      return;
    }

    const formData = new FormData();
    formData.append('imagen', this.imagenPerfilSeleccionada);

    this.http.post(`${API_BASE_URL}/usuarios/mi-perfil/imagen`, formData, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).subscribe({
      next: () => {
        this.mensajeEstado = 'Perfil creado correctamente.';
        this.router.navigateByUrl('/mi-perfil');
      },
      error: () => {
        this.mensajeEstado = 'La cuenta se creó, pero la foto no pudo guardarse.';
        this.router.navigateByUrl('/mi-perfil');
      }
    });
  }

  onSubmit(): void {
    this.formularioRegistro.markAllAsTouched();

    if (this.formularioRegistro.invalid) {
      this.mensajeEstado = 'Revisá los campos y corregí los errores antes de continuar.';
      return;
    }

    const datos = this.formularioRegistro.getRawValue();

    this.http.post<{ token: string; mensaje: string }>(`${API_BASE_URL}/autenticacion/registro`, {
      nombre: `${datos.nombre} ${datos.apellido}`.trim(),
      nombreUsuario: datos.nombreUsuario,
      email: datos.correo,
      contrasena: datos.contrasena
    }).subscribe({
      next: (respuesta) => {
        localStorage.setItem('tokenRedSocial', respuesta.token);
        this.mensajeEstado = respuesta.mensaje || 'Registro exitoso.';
        this.subirFotoPerfil(respuesta.token);
      },
      error: () => {
        this.mensajeEstado = 'No se pudo completar el registro. Revisá los datos e intentá nuevamente.';
      }
    });
  }
}
