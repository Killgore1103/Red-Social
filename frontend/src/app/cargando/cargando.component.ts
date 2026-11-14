import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { API_BASE_URL } from '../config/api';

@Component({
  selector: 'app-cargando',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cargando.component.html',
  styleUrl: './cargando.component.scss',
})
export class CargandoComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  error = false;

  ngOnInit(): void {
    this.verificarSesion();
  }

  verificarSesion(): void {
    this.error = false;
    this.http.post(`${API_BASE_URL}/autenticacion/autorizar`, {}).subscribe({
      next: () => this.router.navigateByUrl('/publicaciones', { replaceUrl: true }),
      error: (error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.router.navigateByUrl('/iniciar-sesion', { replaceUrl: true });
        } else {
          this.error = true;
          this.cdr.markForCheck();
        }
      },
    });
  }
}
