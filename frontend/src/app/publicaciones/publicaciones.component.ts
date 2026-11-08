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
  orden: 'fecha' | 'likes' = 'fecha';
  pagina = 1;
  readonly limite = 10;
  total = 0;

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.total / this.limite));
  }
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
    this.cargando = true;
    this.errorCarga = false;
    this.http.get<{ publicaciones: any[]; total: number }>(`${API_BASE_URL}/publicaciones`, {
      params: { orden: this.orden, offset: (this.pagina - 1) * this.limite, limit: this.limite }
    }).subscribe({
      next: ({ publicaciones: publicacionesBackend, total }) => {
        this.total = total;
        if (this.pagina > this.totalPaginas) {
          this.pagina = this.totalPaginas;
          this.cargarPublicaciones();
          return;
        }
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
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 401) this.router.navigateByUrl('/iniciar-sesion');
        this.cargando = false;
        this.errorCarga = true;
        this.cdr.markForCheck();
      }
    });
  }

  cambiarOrden(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    if (valor !== 'fecha' && valor !== 'likes') return;
    this.orden = valor;
    this.pagina = 1;
    this.cargando = true;
    this.errorCarga = false;
    this.cargarPublicaciones();
  }

  cambiarPagina(pagina: number): void {
    if (this.cargando || pagina < 1 || pagina > this.totalPaginas) return;
    this.pagina = pagina;
    this.cargarPublicaciones();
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
        if (this.orden === 'likes') this.cargarPublicaciones();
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
        this.cargarPublicaciones();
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
      next: () => {
        this.formularioPublicacion.reset();
        this.pagina = 1;
        this.cargarPublicaciones();
      },
      error: () => {
        this.errorCarga = true;
        this.formularioPublicacion.reset();
      }
    });
  }
}
