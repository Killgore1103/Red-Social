import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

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

  onSubmit(): void {
    this.formularioRegistro.markAllAsTouched();

    if (this.formularioRegistro.invalid) {
      this.mensajeEstado = 'Revisá los campos y corregí los errores antes de continuar.';
      return;
    }

    this.mensajeEstado = 'Registro exitoso. (Simulación del sprint #1)';
    console.log('Datos del registro', this.formularioRegistro.getRawValue());
  }
}
