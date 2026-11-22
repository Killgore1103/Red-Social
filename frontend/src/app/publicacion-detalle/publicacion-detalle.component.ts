import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { API_BASE_URL } from '../config/api';
import { validarTexto } from '../validadores/texto';
import { AutoajustarDirective } from '../directivas/autoajustar.directive';
import { EnfocarDirective } from '../directivas/enfocar.directive';

interface Comentario {
  _id: string;
  autorId: string;
  autor: string;
  texto: string;
  creadoEn: string;
  modificado: boolean;
}

interface PublicacionDetalle {
  autorId: string;
  titulo: string;
  cuerpo: string;
  autor: string;
  creadoEn: string;
  imagenUrl?: string;
}

@Component({
  selector: 'app-publicacion-detalle', standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AutoajustarDirective, EnfocarDirective],
  templateUrl: './publicacion-detalle.component.html',
  styleUrl: './publicacion-detalle.component.scss',
})
export class PublicacionDetalleComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly url = `${API_BASE_URL}/publicaciones/${this.ruta.snapshot.paramMap.get('id')}`;

  publicacion?: PublicacionDetalle;
  usuarioId = '';
  esAdministrador = false;
  confirmarEliminacion = false;
  eliminando = false;
  errorEliminacion = '';

  get puedeEliminar(): boolean {
    return !!this.usuarioId && !!this.publicacion && (this.esAdministrador || this.publicacion.autorId === this.usuarioId);
  }

  eliminarPublicacion(): void {
    if (!this.puedeEliminar || !this.confirmarEliminacion || this.eliminando) return;
    this.eliminando = true;
    this.errorEliminacion = '';
    this.http.delete(this.url).subscribe({
      next: () => {
        this.confirmarEliminacion = false;
        this.eliminando = false;
        this.publicacion = undefined;
        this.comentarios = [];
        this.router.navigateByUrl('/publicaciones');
        this.cdr.markForCheck();
      },
      error: () => {
        this.eliminando = false;
        this.errorEliminacion = 'No se pudo eliminar la publicación. Intentá nuevamente.';
        this.cdr.markForCheck();
      },
    });
  }
  comentarios: Comentario[] = [];
  total = 0;
  readonly limite = 5;
  cargando = true;
  cargandoComentarios = false;
  guardando = false;
  editandoId = '';
  error = '';
  errorComentarios = '';
  readonly formulario = this.fb.nonNullable.group({ texto: ['', validarTexto(1, 500)] });
  readonly edicion = this.fb.nonNullable.group({ texto: ['', validarTexto(1, 500)] });

  ngOnInit(): void {
    this.http.get<{ id: string; perfil: string }>(`${API_BASE_URL}/autenticacion/mi-perfil`).subscribe({
      next: (usuario) => { this.usuarioId = usuario.id; this.esAdministrador = usuario.perfil === 'administrador'; this.cargarPublicacion(); },
      error: () => { this.cargando = false; this.error = 'No se pudo cargar la publicación.'; this.cdr.markForCheck(); },
    });
  }

  cargarPublicacion(): void {
    this.error = '';
    this.cargando = true;
    this.http.get<PublicacionDetalle>(this.url).subscribe({
      next: (publicacion) => {
        this.publicacion = { ...publicacion, imagenUrl: publicacion.imagenUrl?.startsWith('/uploads/')
          ? `${API_BASE_URL}${publicacion.imagenUrl}` : publicacion.imagenUrl };
        this.cargando = false;
        this.cargarComentarios(true);
        this.cdr.markForCheck();
      },
      error: () => { this.cargando = false; this.error = 'La publicación no está disponible.'; this.cdr.markForCheck(); },
    });
  }

  cargarComentarios(reiniciar = false): void {
    if (this.cargandoComentarios) return;
    this.cargandoComentarios = true;
    this.errorComentarios = '';
    const offset = reiniciar ? 0 : this.comentarios.length;
    this.http.get<{ comentarios: Comentario[]; total: number }>(`${this.url}/comentarios`, {
      params: { offset, limit: this.limite },
    }).subscribe({
      next: (respuesta) => {
        this.comentarios = reiniciar ? respuesta.comentarios : [...this.comentarios, ...respuesta.comentarios];
        this.total = respuesta.total;
        this.cargandoComentarios = false;
        this.cdr.markForCheck();
      },
      error: () => { this.cargandoComentarios = false; this.errorComentarios = 'No se pudieron cargar los comentarios.'; this.cdr.markForCheck(); },
    });
  }

  comentar(): void {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid || this.guardando || this.cargandoComentarios) return;
    this.guardando = true;
    this.errorComentarios = '';
    this.http.post<Comentario>(`${this.url}/comentarios`, { texto: this.formulario.controls.texto.value.trim() }).subscribe({
      next: () => {
        this.guardando = false;
        this.formulario.reset();
        this.cargarComentarios(true);
        this.cdr.markForCheck();
      },
      error: () => { this.guardando = false; this.errorComentarios = 'No se pudo guardar el comentario. Podés reintentar.'; this.cdr.markForCheck(); },
    });
  }

  editar(comentario: Comentario): void {
    this.editandoId = comentario._id;
    this.edicion.controls.texto.setValue(comentario.texto);
    this.errorComentarios = '';
  }

  guardarEdicion(comentario: Comentario): void {
    this.edicion.markAllAsTouched();
    if (this.edicion.invalid || this.guardando) return;
    this.guardando = true;
    const texto = this.edicion.controls.texto.value.trim();
    this.http.put(`${this.url}/comentarios/${comentario._id}`, { texto }).subscribe({
      next: () => {
        comentario.texto = texto;
        comentario.modificado = true;
        this.editandoId = '';
        this.guardando = false;
        this.cdr.markForCheck();
      },
      error: () => { this.guardando = false; this.errorComentarios = 'No se pudo editar el comentario.'; this.cdr.markForCheck(); },
    });
  }
}
