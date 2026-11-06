import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { API_BASE_URL } from '../config/api';

interface Publicacion {
  id: string | number;
  titulo: string;
  autor: string;
  autorId: string;
  fecha: string;
  mensaje: string;
  imagen?: string;
  cantidadLikes: number;
  meGusta: boolean;
  guardandoLike?: boolean;
  errorLike?: string;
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
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly cacheKey = 'redSocialPublicacionesCache';

  cargando = true;
  errorCarga = false;
  usuarioId = '';
  mensajeEliminacion = '';

  readonly formularioPublicacion = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    mensaje: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(280)]],
    imagen: ['']
  });

  publicaciones: Publicacion[] = [];

  ngOnInit(): void {
    this.http.get<{ id: string }>(`${API_BASE_URL}/autenticacion/mi-perfil`).subscribe({
      next: (usuario) => {
        this.usuarioId = usuario.id;
        this.cargarPublicaciones();
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 401) this.router.navigateByUrl('/iniciar-sesion');
        this.cargando = false;
        this.errorCarga = true;
      }
    });
  }

  private cargarPublicaciones(): void {
    this.http.get<any[]>(`${API_BASE_URL}/publicaciones`).subscribe({
      next: (publicacionesBackend) => {
        this.publicaciones = publicacionesBackend.map((publicacion) => ({
          id: publicacion.id ?? publicacion._id ?? Date.now().toString(),
          titulo: publicacion.titulo ?? 'Sin título',
          autor: publicacion.autorNombre ?? publicacion.autor ?? 'Usuario',
          autorId: publicacion.autorId ?? '',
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
      error: (error: HttpErrorResponse) => {
        if (error.status === 401) this.router.navigateByUrl('/iniciar-sesion');
        this.cargando = false;
        this.errorCarga = true;
      }
    });
  }

  recargarPublicaciones(): void {
    this.cargando = true;
    this.errorCarga = false;
    this.ngOnInit();
  }

  alternarLike(publicacion: Publicacion): void {
    if (publicacion.guardandoLike) return;
    publicacion.guardandoLike = true;
    publicacion.errorLike = '';
    const url = `${API_BASE_URL}/publicaciones/${publicacion.id}/likes`;
    const peticion = publicacion.meGusta
      ? this.http.delete<{ cantidadLikes: number; meGusta: boolean }>(url)
      : this.http.post<{ cantidadLikes: number; meGusta: boolean }>(url, {});
    peticion.subscribe({
      next: (respuesta) => {
        publicacion.cantidadLikes = respuesta.cantidadLikes;
        publicacion.meGusta = respuesta.meGusta;
        publicacion.guardandoLike = false;
        this.cdr.markForCheck();
        localStorage.setItem(this.cacheKey, JSON.stringify(this.publicaciones));
      },
      error: (error: HttpErrorResponse) => {
        publicacion.guardandoLike = false;
        this.cdr.markForCheck();
        publicacion.errorLike = 'No se pudo actualizar el me gusta. Intentá nuevamente.';
        if (error.status === 401) this.router.navigateByUrl('/iniciar-sesion');
        if (error.status === 409) this.cargarPublicaciones();
      }
    });
  }

  eliminarPublicacion(idPublicacion: string | number): void {
    this.mensajeEliminacion = '';
    this.http.delete(`${API_BASE_URL}/publicaciones/${idPublicacion}`).subscribe({
      next: () => {
        this.publicaciones = this.publicaciones.filter((publicacion) => publicacion.id !== idPublicacion);
        localStorage.setItem(this.cacheKey, JSON.stringify(this.publicaciones));
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 401) this.router.navigateByUrl('/iniciar-sesion');
        this.mensajeEliminacion = 'No se pudo eliminar la publicación. Intentá nuevamente.';
      }
    });
  }

  crearPublicacion(): void {
    this.formularioPublicacion.markAllAsTouched();

    if (this.formularioPublicacion.invalid) {
      return;
    }

    const datos = this.formularioPublicacion.getRawValue();
    this.http.post<any>(`${API_BASE_URL}/publicaciones`, {
      titulo: datos.titulo.trim(),
      contenido: datos.mensaje.trim(),
      imagenUrl: datos.imagen?.trim() || undefined
    }).subscribe({
      next: (publicacionCreada) => {
        const nuevaPublicacion: Publicacion = {
          id: publicacionCreada.id ?? publicacionCreada._id ?? Date.now().toString(),
          titulo: publicacionCreada.titulo,
          autor: publicacionCreada.autorNombre ?? publicacionCreada.autor ?? 'Usuario',
          autorId: publicacionCreada.autorId ?? '',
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
