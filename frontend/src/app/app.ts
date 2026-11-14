import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { SesionService } from './autenticacion/sesion.service';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CargaService } from './compartidos/carga.service';
import { SpinnerComponent } from './compartidos/spinner.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, SpinnerComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  readonly sesion = inject(SesionService);
  readonly carga = inject(CargaService);
  ngOnInit(): void { this.sesion.comprobar(); }
  readonly navItems = [
    { label: 'Publicaciones', route: '/publicaciones' },
    { label: 'Mi perfil', route: '/mi-perfil' }
  ];
}
