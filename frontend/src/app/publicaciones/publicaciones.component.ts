import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { API_BASE_URL } from '../config/api';

interface Publicacion {
  id: string | number;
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
export class PublicacionesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cacheKey = 'redSocialPublicacionesCache';

  cargando = true;
  errorCarga = false;

  readonly formularioPublicacion = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    mensaje: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(280)]],
    imagen: ['']
  });

  publicaciones: Publicacion[] = [];

  ngOnInit(): void {
    const token = localStorage.getItem('tokenRedSocial');

    if (!token) {
      this.router.navigateByUrl('/iniciar-sesion');
      return;
    }

    const cache = localStorage.getItem(this.cacheKey);

    if (cache) {
      try {
        this.publicaciones = JSON.parse(cache) as Publicacion[];
        this.cargando = false;
        this.errorCarga = false;
      } catch {
        this.publicaciones = [];
      }
    }

    this.cargarPublicaciones(token);
  }

  private cargarPublicaciones(token: string): void {
    this.http.get<any[]>(`${API_BASE_URL}/publicaciones`, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: (publicacionesBackend) => {
        this.publicaciones = publicacionesBackend.map((publicacion) => ({
          id: publicacion.id ?? publicacion._id ?? Date.now().toString(),
          titulo: publicacion.titulo ?? 'Sin título',
          autor: publicacion.autorNombre ?? publicacion.autor ?? 'Usuario',
          fecha: publicacion.fecha ? new Date(publicacion.fecha).toLocaleString() : 'Ahora mismo',
          mensaje: publicacion.cuerpo ?? publicacion.contenido ?? publicacion.mensaje ?? '',
          imagen: publicacion.imagen ?? publicacion.imagenUrl ?? undefined,
          cantidadLikes: Number(publicacion.cantidadLikes ?? 0),
          meGusta: Boolean(publicacion.meGusta)
        }));

        localStorage.setItem(this.cacheKey, JSON.stringify(this.publicaciones));
        this.cargando = false;
        this.errorCarga = false;
      },
      error: () => {
        this.cargando = false;
        this.errorCarga = true;
      }
    });
  }

  recargarPublicaciones(): void {
    const token = localStorage.getItem('tokenRedSocial');

    if (!token) {
      this.router.navigateByUrl('/iniciar-sesion');
      return;
    }

    this.cargando = true;
    this.errorCarga = false;
    this.cargarPublicaciones(token);
  }

  alternarLike(publicacion: Publicacion): void {
    publicacion.meGusta = !publicacion.meGusta;
    publicacion.cantidadLikes += publicacion.meGusta ? 1 : -1;
  }

  eliminarPublicacion(idPublicacion: string | number): void {
    const token = localStorage.getItem('tokenRedSocial');

    if (!token) {
      this.router.navigateByUrl('/iniciar-sesion');
      return;
    }

    this.http.delete(`${API_BASE_URL}/publicaciones/${idPublicacion}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: () => {
        this.publicaciones = this.publicaciones.filter((publicacion) => publicacion.id !== idPublicacion);
        localStorage.setItem(this.cacheKey, JSON.stringify(this.publicaciones));
      },
      error: () => {
        this.publicaciones = this.publicaciones.filter((publicacion) => publicacion.id !== idPublicacion);
      }
    });
  }

  crearPublicacion(): void {
    this.formularioPublicacion.markAllAsTouched();

    if (this.formularioPublicacion.invalid) {
      return;
    }

    const datos = this.formularioPublicacion.getRawValue();
    const token = localStorage.getItem('tokenRedSocial');

    if (!token) {
      this.router.navigateByUrl('/iniciar-sesion');
      return;
    }

    this.http.post<any>(`${API_BASE_URL}/publicaciones`, {
      titulo: datos.titulo.trim(),
      contenido: datos.mensaje.trim(),
      imagenUrl: datos.imagen?.trim() || undefined
    }, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: (publicacionCreada) => {
        const nuevaPublicacion: Publicacion = {
          id: publicacionCreada.id ?? publicacionCreada._id ?? Date.now().toString(),
          titulo: publicacionCreada.titulo,
          autor: publicacionCreada.autorNombre ?? publicacionCreada.autor ?? 'Usuario',
          fecha: publicacionCreada.fecha ? new Date(publicacionCreada.fecha).toLocaleString() : 'Ahora mismo',
          mensaje: publicacionCreada.cuerpo ?? publicacionCreada.contenido ?? publicacionCreada.mensaje ?? '',
          imagen: publicacionCreada.imagen ?? publicacionCreada.imagenUrl ?? undefined,
          cantidadLikes: Number(publicacionCreada.cantidadLikes ?? 0),
          meGusta: false
        };

        this.publicaciones.unshift(nuevaPublicacion);
        localStorage.setItem(this.cacheKey, JSON.stringify(this.publicaciones));
        this.formularioPublicacion.reset();
      },
      error: () => {
        this.errorCarga = true;
        this.formularioPublicacion.reset();
      }
    });
  }
}
