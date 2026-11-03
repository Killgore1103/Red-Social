import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

interface Publicacion {
  id: number;
  titulo: string;
  autor: string;
  fecha: string;
  mensaje: string;
  imagen?: string;
  cantidadLikes: number;
  meGusta: boolean;
}

@Component({
  selector: 'app-publicaciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './publicaciones.component.html',
  styleUrl: './publicaciones.component.scss'
})
export class PublicacionesComponent {
  private readonly fb = inject(FormBuilder);

  readonly formularioPublicacion = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    mensaje: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(280)]],
    imagen: ['']
  });

  publicaciones: Publicacion[] = [
    {
      id: 1,
      titulo: 'Experiencia de la jornada',
      autor: 'Lucía',
      fecha: 'Hace 2 horas',
      mensaje: 'Hoy aprendí algo muy útil sobre diseño y accesibilidad. También me motivó mucho trabajar en equipo y terminar la parte visual del proyecto.',
      imagen: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
      cantidadLikes: 24,
      meGusta: false
    },
    {
      id: 2,
      titulo: 'Avance del sprint',
      autor: 'Mateo',
      fecha: 'Hace 5 horas',
      mensaje: 'La base del frontend ya está muy avanzando. Queda pulir detalles de la navegación y terminar la experiencia del feed.',
      cantidadLikes: 18,
      meGusta: true
    },
    {
      id: 3,
      titulo: 'Reflexión personal',
      autor: 'Sofía',
      fecha: 'Ayer',
      mensaje: 'La constancia hace la diferencia más que la perfección. Cada pequeño avance se siente grande cuando se trabaja con orden.',
      imagen: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
      cantidadLikes: 31,
      meGusta: false
    }
  ];

  alternarLike(publicacion: Publicacion): void {
    publicacion.meGusta = !publicacion.meGusta;
    publicacion.cantidadLikes += publicacion.meGusta ? 1 : -1;
  }

  eliminarPublicacion(idPublicacion: number): void {
    this.publicaciones = this.publicaciones.filter((publicacion) => publicacion.id !== idPublicacion);
  }

  crearPublicacion(): void {
    this.formularioPublicacion.markAllAsTouched();

    if (this.formularioPublicacion.invalid) {
      return;
    }

    const datos = this.formularioPublicacion.getRawValue();

    const nuevaPublicacion: Publicacion = {
      id: Date.now(),
      titulo: datos.titulo.trim(),
      autor: 'Tú',
      fecha: 'Ahora mismo',
      mensaje: datos.mensaje.trim(),
      imagen: datos.imagen?.trim() || undefined,
      cantidadLikes: 0,
      meGusta: false
    };

    this.publicaciones.unshift(nuevaPublicacion);
    this.formularioPublicacion.reset();
  }
}
