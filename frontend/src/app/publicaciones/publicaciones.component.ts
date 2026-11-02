import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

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
  imports: [CommonModule],
  templateUrl: './publicaciones.component.html',
  styleUrl: './publicaciones.component.scss'
})
export class PublicacionesComponent {
  publicaciones: Publicacion[] = [
    {
      id: 1,
      titulo: 'Prueba',
      autor: 'Yo',
      fecha: 'Hace 2 horas',
      mensaje: 'A ver si se ve la imagen',
      imagen: 'https://imgs.search.brave.com/mp-LCvmAQInVnn889Jh81ZIPSSdBkA6pYeCXLhZ9_ik/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9mb3Rv/cy5wZXJmaWwuY29t/LzIwMTcvMDUvMDEv/MDUxOF9jaHJpc19j/b3JuZWxsX2cyMS5q/cGc',
      cantidadLikes: 24,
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
}
