import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface PublicacionPerfil {
  id: number;
  titulo: string;
  fecha: string;
  mensaje: string;
  comentarios: number;
  likes: number;
}

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss'
})
export class PerfilComponent {
  usuario = {
    nombre: 'Gonzalo Ochoa',
    nombreUsuario: '@killgore',
    correo: 'gonzalito@email.com',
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
      comentarios: 14,
      likes: 82
    },
    {
      id: 2,
      titulo: 'Avance del sprint',
      fecha: 'Ayer',
      mensaje: 'Estoy cerrando la parte de perfil y el feed para que la app tenga una experiencia más sólida y coherente.',
      comentarios: 9,
      likes: 63
    },
    {
      id: 3,
      titulo: 'Reflexión del día',
      fecha: 'Hace 2 días',
      mensaje: 'La mejor forma de mejorar es mantener una base ordenada y hacer pequeños avances con consistencia.',
      comentarios: 18,
      likes: 91
    }
  ];
}
