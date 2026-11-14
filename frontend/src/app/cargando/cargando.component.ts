import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SesionService } from '../autenticacion/sesion.service';

@Component({
  selector: 'app-cargando', standalone: true, imports: [CommonModule],
  templateUrl: './cargando.component.html', styleUrl: './cargando.component.scss',
})
export class CargandoComponent {
  readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      if (!this.sesion.comprobando() && !this.sesion.errorComprobacion()) {
        this.router.navigateByUrl(this.sesion.activa() ? '/publicaciones' : '/iniciar-sesion', { replaceUrl: true });
      }
    });
  }
}
