import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

interface PublicacionPerfil {
  id: number;
  titulo: string;
  fecha: string;
  mensaje: string;
  likes: number;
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
    { etiqueta: 'Seguidores', valor: '9.4K' },
    { etiqueta: 'Siguiendo', valor: '421' },
    { etiqueta: 'Me gusta', valor: '18.6K' }
  ];

  ultimasPublicaciones: PublicacionPerfil[] = [
    {
      id: 1,
      titulo: 'Explorando nuevas ideas',
      fecha: 'Hace 2 horas',
      mensaje: 'Hoy me tomé un tiempo para revisar referencias visuales y ajustar la identidad del proyecto. El detalle hace la diferencia.',
      likes: 82
    },
    {
      id: 2,
      titulo: 'Avance del sprint',
      fecha: 'Ayer',
      mensaje: 'Estoy cerrando la parte de perfil y el feed para que la app tenga una experiencia más sólida y coherente.',
      likes: 63
    },
    {
      id: 3,
      titulo: 'Reflexión del día',
      fecha: 'Hace 2 días',
      mensaje: 'La mejor forma de mejorar es mantener una base ordenada y hacer pequeños avances con consistencia.',
      likes: 91
    }
  ];

  ngOnInit(): void {
    const token = localStorage.getItem('tokenRedSocial');

    if (!token) {
      this.cargando = false;
      this.cdr.detectChanges();
      this.router.navigateByUrl('/iniciar-sesion');
      return;
    }

    this.http.get<UsuarioPerfilBackend>('http://localhost:3000/autenticacion/mi-perfil', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).subscribe({
      next: (perfil) => {
        console.log('Perfil recibido:', perfil);
        this.usuario = {
          ...this.usuario,
          nombre: perfil.nombre || this.usuario.nombre,
          nombreUsuario: perfil.nombreUsuario ? `@${perfil.nombreUsuario}` : this.usuario.nombreUsuario,
          correo: perfil.email || this.usuario.correo
        };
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
