import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { API_BASE_URL } from '../config/api';
import { PublicacionComponent } from './publicacion/publicacion.component';
import type { Publicacion } from './publicacion.interface';
import { validarTexto } from '../validadores/texto';


@Component({
  selector: 'app-publicaciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PublicacionComponent],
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
  esAdministrador = false;
  orden: 'fecha' | 'likes' = 'fecha';
  pagina = 1;
  readonly limite = 10;
  total = 0;

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.total / this.limite));
  }
  mensajeEliminacion = '';
  mensajePublicacion = '';
  guardandoPublicacion = false;
  imagenSeleccionada: File | null = null;
  errorImagen = '';
  @ViewChild('archivoImagen') archivoImagen?: ElementRef<HTMLInputElement>;

  readonly formularioPublicacion = this.fb.nonNullable.group({
    titulo: ['', validarTexto(3, 80)],
    mensaje: ['', validarTexto(10, 500)]
  });

  publicaciones: Publicacion[] = [];

  ngOnInit(): void {
    this.http.get<{ id: string; perfil: 'usuario' | 'administrador' }>(`${API_BASE_URL}/autenticacion/mi-perfil`).subscribe({
      next: (usuario) => {
        this.usuarioId = usuario.id;
        this.esAdministrador = usuario.perfil === 'administrador';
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
          imagen: this.normalizarImagen(publicacion.imagen ?? publicacion.imagenUrl),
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

  private normalizarImagen(imagen?: string): string | undefined {
    return imagen?.startsWith('/uploads/') ? `${API_BASE_URL}${imagen}` : imagen;
  }

  seleccionarImagen(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0] ?? null;
    this.errorImagen = '';
    this.imagenSeleccionada = null;
    if (!archivo) return;
    if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(archivo.type)) {
      this.errorImagen = 'Elegí una imagen PNG, JPEG, GIF o WebP.';
    } else if (archivo.size > 3 * 1024 * 1024) {
      this.errorImagen = 'La imagen no puede superar los 3 MB.';
    } else {
      this.imagenSeleccionada = archivo;
    }
  }

  crearPublicacion(): void {
    if (this.guardandoPublicacion) return;
    this.formularioPublicacion.markAllAsTouched();
    if (this.formularioPublicacion.invalid || this.errorImagen) return;

    const datos = this.formularioPublicacion.getRawValue();
    const cuerpo = new FormData();
    cuerpo.append('titulo', datos.titulo.trim());
    cuerpo.append('contenido', datos.mensaje.trim());
    if (this.imagenSeleccionada) cuerpo.append('imagen', this.imagenSeleccionada);

    this.guardandoPublicacion = true;
    this.mensajePublicacion = '';
    this.http.post(`${API_BASE_URL}/publicaciones`, cuerpo).subscribe({
      next: () => {
        this.guardandoPublicacion = false;
        this.formularioPublicacion.reset();
        this.imagenSeleccionada = null;
        if (this.archivoImagen) this.archivoImagen.nativeElement.value = '';
        this.pagina = 1;
        this.cargarPublicaciones();
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.guardandoPublicacion = false;
        const mensaje = error.error?.message;
        this.mensajePublicacion = error.status === 413
          ? 'La imagen no puede superar los 3 MB.'
          : error.status === 400 && mensaje
            ? (Array.isArray(mensaje) ? mensaje.join(' ') : mensaje)
            : 'No se pudo publicar. Conservamos el texto y la imagen para que puedas reintentar.';
        if (error.status === 401) this.router.navigateByUrl('/iniciar-sesion');
        this.cdr.markForCheck();
      }
    });
  }
}
