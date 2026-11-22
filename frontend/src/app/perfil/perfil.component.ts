import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { API_BASE_URL } from '../config/api';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { validarTexto } from '../validadores/texto';
import { NombreCompletoPipe } from '../pipes/nombre-completo.pipe';
import { EnfocarDirective } from '../directivas/enfocar.directive';
import { ImagenAlternativaDirective } from '../directivas/imagen-alternativa.directive';
import { AutoajustarDirective } from '../directivas/autoajustar.directive';

interface ComentarioPerfil {
  autor: string;
  texto: string;
  creadoEn?: string;
}

interface PublicacionPerfil {
  id: string;
  titulo: string;
  fecha: string;
  mensaje: string;
  likes: number;
  comentarios: ComentarioPerfil[];
}

interface UsuarioPerfilBackend {
  id: string;
  nombre: string;
  apellido?: string;
  fechaNacimiento?: string | null;
  biografia?: string;
  nombreUsuario: string;
  email: string;
  imagenPerfil?: string | null;
  creadoEn?: string;
}

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NombreCompletoPipe, EnfocarDirective, ImagenAlternativaDirective, AutoajustarDirective],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss'
})
export class PerfilComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private perfil?: UsuarioPerfilBackend;
  editando = false;
  guardandoPerfil = false;
  errorEdicion = '';
  mensajePerfil = '';
  readonly formularioPerfil = this.fb.nonNullable.group({
    nombre: ['', validarTexto(2)],
    apellido: ['', validarTexto(1)],
    nombreUsuario: ['', [validarTexto(3), Validators.pattern(/^[a-zA-Z0-9._-]+$/)]],
    email: ['', [Validators.required, Validators.email]],
    fechaNacimiento: ['', Validators.required],
    biografia: ['', validarTexto(1, 160)],
  });

  editarPerfil(): void {
    if (!this.perfil) return;
    this.formularioPerfil.reset({
      nombre: this.perfil.nombre, apellido: this.perfil.apellido ?? '',
      nombreUsuario: this.perfil.nombreUsuario, email: this.perfil.email,
      fechaNacimiento: this.perfil.fechaNacimiento?.slice(0, 10) ?? '',
      biografia: this.perfil.biografia ?? '',
    });
    this.errorEdicion = '';
    this.mensajePerfil = '';
    this.editando = true;
  }

  guardarPerfil(): void {
    if (this.guardandoPerfil) return;
    if (this.formularioPerfil.invalid) { this.formularioPerfil.markAllAsTouched(); return; }
    this.guardandoPerfil = true;
    this.errorEdicion = '';
    this.http.put<UsuarioPerfilBackend>(`${API_BASE_URL}/usuarios/mi-perfil`, this.formularioPerfil.getRawValue()).subscribe({
      next: (perfil) => {
        this.mostrarPerfil(perfil);
        this.cargarUltimasPublicaciones(perfil.id);
        this.guardandoPerfil = false;
        this.editando = false;
        this.mensajePerfil = 'Perfil actualizado.';
        this.cdr.detectChanges();
      },
      error: (error) => {
        const mensaje = error.error?.message;
        this.errorEdicion = Array.isArray(mensaje) ? mensaje.join(' ') : mensaje || 'No se pudo actualizar el perfil. Intentá nuevamente.';
        this.guardandoPerfil = false;
        this.cdr.detectChanges();
      },
    });
  }

  private mostrarPerfil(perfil: UsuarioPerfilBackend): void {
    this.perfil = perfil;
    this.usuario = {
      nombre: [perfil.nombre, perfil.apellido].filter(Boolean).join(' '),
      biografia: perfil.biografia || 'Sin descripción',
      fechaNacimiento: perfil.fechaNacimiento ? perfil.fechaNacimiento.slice(0, 10).split('-').reverse().join('/') : 'Sin informar',
      nombreUsuario: `@${perfil.nombreUsuario}`, correo: perfil.email,
      imagenPerfil: this.normalizarImagenPerfil(perfil.imagenPerfil),
    };
  }

  cargando = true;
  errorCarga = false;
  imagenPerfilSeleccionada: File | null = null;

  usuario = {
    nombre: '',
    nombreUsuario: '',
    correo: '',
    biografia: 'Sin descripción',
    fechaNacimiento: 'Sin informar',
    imagenPerfil: ''
  };

  ultimasPublicaciones: PublicacionPerfil[] = [];

  onImagenSeleccionada(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.imagenPerfilSeleccionada = input.files?.[0] ?? null;
  }

  subirFotoPerfil(): void {
    if (!this.imagenPerfilSeleccionada) {
      return;
    }

    const formData = new FormData();
    formData.append('imagen', this.imagenPerfilSeleccionada);

    this.http.post<any>(`${API_BASE_URL}/usuarios/mi-perfil/imagen`, formData).subscribe({
      next: (usuarioActualizado) => {
        const imagenPerfil = this.normalizarImagenPerfil(usuarioActualizado?.imagenPerfil);

        this.usuario = {
          ...this.usuario,
          imagenPerfil
        };
        this.imagenPerfilSeleccionada = null;
        this.cdr.detectChanges();
      },
      error: () => {
        this.imagenPerfilSeleccionada = null;
      }
    });
  }

  private normalizarImagenPerfil(imagen?: string | null): string {
    if (!imagen) {
      return '';
    }

    return imagen.startsWith('http') ? imagen : `${API_BASE_URL}${imagen}`;
  }

  private formatearFecha(fecha: string | Date | undefined): string {
    if (!fecha) {
      return 'Sin fecha';
    }

    return new Date(fecha).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  private cargarUltimasPublicaciones(idUsuario: string): void {
    this.http.get<{ publicaciones: any[] }>(`${API_BASE_URL}/publicaciones`, {
      params: { autorId: idUsuario, offset: 0, limit: 3, orden: 'fecha' }
    }).subscribe({
      next: ({ publicaciones }) => {
        this.ultimasPublicaciones = publicaciones
          .map((publicacion) => ({
            id: publicacion.id ?? publicacion._id ?? '',
            titulo: publicacion.titulo ?? 'Sin título',
            fecha: this.formatearFecha(publicacion.creadoEn ?? publicacion.fecha ?? publicacion.datetime),
            mensaje: publicacion.cuerpo ?? publicacion.contenido ?? publicacion.mensaje ?? '',
            likes: Number(publicacion.cantidadLikes ?? 0),
            comentarios: Array.isArray(publicacion.comentarios)
              ? publicacion.comentarios.map((comentario: any) => ({
                  autor: comentario.autor ?? 'Usuario',
                  texto: comentario.texto ?? comentario.mensaje ?? '',
                  creadoEn: this.formatearFecha(comentario.creadoEn)
                }))
              : []
          }));

        this.cdr.detectChanges();
      },
      error: () => {
        this.ultimasPublicaciones = [];
        this.cdr.detectChanges();
      }
    });
  }

  ngOnInit(): void {
    this.cargando = true;
    this.errorCarga = false;
    this.http.get<UsuarioPerfilBackend>(`${API_BASE_URL}/autenticacion/mi-perfil`).subscribe({
      next: (perfil) => {
        this.mostrarPerfil(perfil);

        this.cargarUltimasPublicaciones(perfil.id);
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar perfil:', error);
        this.cargando = false;
        this.errorCarga = true;
        this.cdr.detectChanges();
      }
    });
  }
}
