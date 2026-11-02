import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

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

  readonly formularioInicioSesion = this.fb.nonNullable.group({
    identificadorUsuario: ['', Validators.required],
    contrasena: ['', [Validators.required, validarFortalezaContrasena]]
  });

  mensajeEstado = '';

  onSubmit(): void {
    this.formularioInicioSesion.markAllAsTouched();

    if (this.formularioInicioSesion.invalid) {
      this.mensajeEstado = 'Completá los campos correctamente para continuar.';
      return;
    }

    this.mensajeEstado = 'Inicio de sesión exitoso. (Simulación del sprint #1)';
    console.log('Datos del inicio de sesión', this.formularioInicioSesion.getRawValue());
  }
}
