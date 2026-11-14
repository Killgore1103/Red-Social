import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { API_BASE_URL } from '../config/api';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private aviso?: ReturnType<typeof setTimeout>;
  private vencimiento?: ReturnType<typeof setTimeout>;
  private venceEn = 0;

  readonly mostrarAviso = signal(false);
  readonly renovando = signal(false);
  readonly error = signal('');

  programar(venceEn: number): void {
    if (this.venceEn === venceEn) return;
    this.limpiar();
    this.venceEn = venceEn;
    const restante = venceEn - Date.now();
    if (restante <= 0) { this.finalizar(); return; }
    this.aviso = setTimeout(() => this.mostrarAviso.set(true), Math.max(0, restante - 5 * 60 * 1000));
    this.vencimiento = setTimeout(() => this.finalizar(), restante);
  }

  extender(): void {
    if (this.renovando()) return;
    this.renovando.set(true);
    this.error.set('');
    this.http.post<{ venceEn: number }>(`${API_BASE_URL}/autenticacion/refrescar`, {}).subscribe({
      next: ({ venceEn }) => { this.programar(venceEn); this.renovando.set(false); },
      error: () => {
        this.renovando.set(false);
        this.error.set('No se pudo extender la sesión. Intentá nuevamente antes de que venza.');
      },
    });
  }

  continuar(): void { this.mostrarAviso.set(false); }

  limpiar(): void {
    clearTimeout(this.aviso);
    clearTimeout(this.vencimiento);
    this.venceEn = 0;
    this.mostrarAviso.set(false);
    this.error.set('');
  }

  finalizar(): void {
    this.limpiar();
    this.router.navigateByUrl('/iniciar-sesion', { replaceUrl: true });
  }
}
