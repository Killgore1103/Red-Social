import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { SesionService } from './autenticacion/sesion.service';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  readonly sesion = inject(SesionService);
  readonly navItems = [
    { label: 'Iniciar sesión', route: '/iniciar-sesion' },
    { label: 'Registro', route: '/registro' },
    { label: 'Publicaciones', route: '/publicaciones' },
    { label: 'Mi perfil', route: '/mi-perfil' }
  ];
}
