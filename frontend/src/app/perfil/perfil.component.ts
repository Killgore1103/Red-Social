import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { API_BASE_URL } from '../config/api';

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
  nombreUsuario: string;
  email: string;
  creadoEn?: string;
}

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss'
})
export class PerfilComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  cargando = true;

  usuario = {
    nombre: 'Cargando...',
    nombreUsuario: '@usuario',
    correo: 'cargando@correo.com',
    biografia: 'Me gustan los videojuegos, la música y construir experiencias digitales con estilo y claridad.',
    fechaNacimiento: '11/03/2004',
    ubicacion: 'Buenos Aires, Argentina',
    sitioWeb: 'gonzalo.redsocial.dev',
    imagenPerfil: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
    portada: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1600&q=80'
  };

  estadisticas = [
    { etiqueta: 'Publicaciones', valor: '128' },
    { etiqueta: 'Me gusta', valor: '18.6K' }
  ];

  ultimasPublicaciones: PublicacionPerfil[] = [];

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

  private cargarUltimasPublicaciones(token: string, idUsuario: string): void {
    this.http.get<any[]>(`${API_BASE_URL}/publicaciones`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).subscribe({
      next: (publicaciones) => {
        this.ultimasPublicaciones = publicaciones
          .filter((publicacion) => {
            const autorId = publicacion.autorId ?? publicacion.usuarioId ?? publicacion.authorId ?? '';
            return autorId.toString() === idUsuario.toString();
          })
          .sort((a, b) => new Date(b.creadoEn ?? b.fecha ?? 0).getTime() - new Date(a.creadoEn ?? a.fecha ?? 0).getTime())
          .slice(0, 3)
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
    const token = localStorage.getItem('tokenRedSocial');

    if (!token) {
      this.cargando = false;
      this.cdr.detectChanges();
      this.router.navigateByUrl('/iniciar-sesion');
      return;
    }

    this.http.get<UsuarioPerfilBackend>(`${API_BASE_URL}/autenticacion/mi-perfil`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).subscribe({
      next: (perfil) => {
        this.usuario = {
          ...this.usuario,
          nombre: perfil.nombre || this.usuario.nombre,
          nombreUsuario: perfil.nombreUsuario ? `@${perfil.nombreUsuario}` : this.usuario.nombreUsuario,
          correo: perfil.email || this.usuario.correo
        };

        this.cargarUltimasPublicaciones(token, perfil.id);
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar perfil:', error);
        this.cargando = false;
        this.cdr.detectChanges();
        this.router.navigateByUrl('/iniciar-sesion');
      }
    });
  }
}
