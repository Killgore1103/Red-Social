import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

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
    biografia: 'Me gustan los videojuegos y la musica.',
    fechaNacimiento: '11/03/2004',
    imagenPerfil: 'https://imgs.search.brave.com/oKRKfjlahwjwcGzjFaUYn-13RI9IJ7BG8qSPQQYI7Qk/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXQuY29t/L3cvZnVsbC9kLzAv/ZC8yNzYyNjEtMTky/MHgxMjAwLWRlc2t0/b3AtaGQtZHItaG91/c2UtYmFja2dyb3Vu/ZC5qcGc'
  };

  ultimasPublicaciones = [
    {
      titulo: 'Prueba',
      comentarios: 4
    }
  ];
}
