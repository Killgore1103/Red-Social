import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { API_BASE_URL } from '../config/api';
import { validarTexto } from '../validadores/texto';
import { AutoajustarDirective } from '../directivas/autoajustar.directive';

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
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AutoajustarDirective],
  host: { '[class.registro-administrativo]': 'administrativo' },
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.scss'
})
export class RegistroComponent {
  @Input() administrativo = false;
  @Output() usuarioCreado = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly formularioRegistro = this.fb.nonNullable.group(
    {
      nombre: ['', validarTexto(2)],
      apellido: ['', validarTexto(1)],
      correo: ['', [Validators.required, Validators.email]],
      nombreUsuario: ['', [validarTexto(3), Validators.pattern(/^[a-zA-Z0-9._-]+$/)]],
      fechaNacimiento: ['', Validators.required],
      biografia: ['', validarTexto(1, 160)],
      perfil: ['usuario', [Validators.required, Validators.pattern(/^(usuario|administrador)$/)]],
      contrasena: ['', [Validators.required, validarFortalezaContrasena]],
      repetirContrasena: ['', Validators.required]
    },
    { validators: coincidirContrasenas }
  );

  mensajeEstado = '';
  errorImagen = '';
  guardando = false;
  cuentaCreada = false;
  imagenPerfilSeleccionada: File | null = null;

  onImagenSeleccionada(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.imagenPerfilSeleccionada = input.files?.[0] ?? null;
    this.errorImagen = '';
    const archivo = this.imagenPerfilSeleccionada;
    if (archivo && !['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(archivo.type)) {
      this.errorImagen = 'Elegí una imagen PNG, JPEG, GIF o WebP.';
    } else if (archivo && archivo.size > 3 * 1024 * 1024) {
      this.errorImagen = 'La imagen no puede superar los 3 MB.';
    }
  }

  errorCampo(campo: keyof typeof this.formularioRegistro.controls): string {
    const control = this.formularioRegistro.controls[campo];
    if (!control.touched || !control.errors) return '';
    const requeridos = { nombre: 'El nombre es obligatorio.', apellido: 'El apellido es obligatorio.', correo: 'El correo es obligatorio.', nombreUsuario: 'El usuario es obligatorio.',
      fechaNacimiento: 'La fecha de nacimiento es obligatoria.', biografia: 'La descripción es obligatoria.', contrasena: 'La contraseña es obligatoria.', repetirContrasena: 'Repetí la contraseña.' };
    if (campo === 'perfil') return 'Elegí usuario o administrador.';
    if (control.errors['required']) return requeridos[campo];
    if (control.errors['email']) return 'Ingresá un correo válido.';
    if (control.errors['minlength']) return `Debe tener al menos ${control.errors['minlength'].requiredLength} caracteres.`;
    if (control.errors['maxlength']) return `No puede superar los ${control.errors['maxlength'].requiredLength} caracteres.`;
    if (control.errors['pattern']) return 'Usá solo letras, números, puntos, guiones y guiones bajos.';
    if (control.errors['fortalezaContrasena']) return 'Debe tener al menos 8 caracteres, una mayúscula y un número.';
    return 'Revisá este campo.';
  }

  private subirFotoPerfil(): void {
    if (!this.imagenPerfilSeleccionada) {
      this.router.navigateByUrl('/mi-perfil');
      return;
    }

    const formData = new FormData();
    formData.append('imagen', this.imagenPerfilSeleccionada);

    this.http.post(`${API_BASE_URL}/usuarios/mi-perfil/imagen`, formData).subscribe({
      next: () => {
        this.guardando = false;
        this.mensajeEstado = 'Perfil creado correctamente.';
        this.router.navigateByUrl('/mi-perfil');
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;
        const mensaje = error.error?.message;
        this.mensajeEstado = 'La cuenta se creó, pero la foto no pudo guardarse. ' +
          (error.status === 400 && mensaje ? (Array.isArray(mensaje) ? mensaje.join(' ') : mensaje) : 'Podés reintentar la foto o ir a tu perfil.');
        this.cdr.markForCheck();
      }
    });
  }

  onSubmit(): void {
    if (this.guardando || this.errorImagen) return;
    if (this.cuentaCreada) {
      this.guardando = true;
      this.subirFotoPerfil();
      return;
    }
    this.formularioRegistro.markAllAsTouched();

    if (this.formularioRegistro.invalid) {
      this.mensajeEstado = 'Revisá los campos y corregí los errores antes de continuar.';
      return;
    }

    const datos = this.formularioRegistro.getRawValue();
    this.guardando = true;
    this.mensajeEstado = '';

    if (this.administrativo) {
      const formulario = new FormData();
      const { repetirContrasena, correo, ...campos } = datos;
      for (const [clave, valor] of Object.entries({ ...campos, email: correo })) formulario.append(clave, valor);
      if (this.imagenPerfilSeleccionada) formulario.append('imagen', this.imagenPerfilSeleccionada);
      this.http.post(`${API_BASE_URL}/usuarios`, formulario).subscribe({
        next: () => {
          this.guardando = false;
          this.usuarioCreado.emit();
          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          this.guardando = false;
          const mensaje = error.error?.message;
          this.mensajeEstado = mensaje ? (Array.isArray(mensaje) ? mensaje.join(' ') : mensaje) : 'No se pudo crear el usuario. Intentá nuevamente.';
          this.cdr.markForCheck();
        },
      });
      return;
    }

    this.http.post<{ mensaje: string }>(`${API_BASE_URL}/autenticacion/registro`, {
      nombre: datos.nombre.trim(),
      apellido: datos.apellido.trim(),
      fechaNacimiento: datos.fechaNacimiento,
      biografia: datos.biografia.trim(),
      nombreUsuario: datos.nombreUsuario,
      email: datos.correo,
      perfil: datos.perfil,
      contrasena: datos.contrasena
    }).subscribe({
      next: (respuesta) => {
        this.cuentaCreada = true;
        this.formularioRegistro.disable();
        this.mensajeEstado = respuesta.mensaje || 'Registro exitoso.';
        this.subirFotoPerfil();
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;
        const mensaje = error.error?.message;
        this.mensajeEstado = [400, 409].includes(error.status) && mensaje
          ? (Array.isArray(mensaje) ? mensaje.join(' ') : mensaje)
          : 'No se pudo completar el registro. Intentá nuevamente.';
        this.cdr.markForCheck();
      }
    });
  }
}
