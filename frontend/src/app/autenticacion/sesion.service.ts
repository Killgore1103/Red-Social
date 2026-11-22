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
  readonly activa = signal(false);
  readonly esAdministrador = signal(false);
  readonly comprobando = signal(true);
  readonly errorComprobacion = signal(false);
  readonly cerrando = signal(false);
  readonly errorCierre = signal('');

  comprobar(): void {
    this.comprobando.set(true);
    this.errorComprobacion.set(false);
    this.http.post<{ venceEn: number }>(`${API_BASE_URL}/autenticacion/autorizar`, {}).subscribe({
      next: ({ venceEn }) => { this.programar(venceEn); this.comprobando.set(false); },
      error: (error) => {
        this.limpiar();
        this.errorComprobacion.set(error.status !== 401);
        this.comprobando.set(false);
      },
    });
  }

  programar(venceEn: number): void {
    if (this.venceEn === venceEn) return;
    const esAdministrador = this.esAdministrador();
    this.limpiar();
    this.venceEn = venceEn;
    const restante = venceEn - Date.now();
    if (restante <= 0) { this.finalizar(); return; }
    this.activa.set(true);
    this.esAdministrador.set(esAdministrador);
    this.comprobando.set(false);
    this.aviso = setTimeout(() => this.mostrarAviso.set(true), Math.max(0, restante - 1 * 60 * 1000));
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
    this.activa.set(false);
    this.esAdministrador.set(false);
    this.mostrarAviso.set(false);
    this.error.set('');
    this.errorCierre.set('');
  }

  finalizar(): void {
    this.limpiar();
    this.router.navigateByUrl('/iniciar-sesion', { replaceUrl: true });
  }

  cerrarSesion(): void {
    if (this.cerrando()) return;
    this.cerrando.set(true);
    this.errorCierre.set('');
    this.http.post(`${API_BASE_URL}/autenticacion/cerrar-sesion`, {}).subscribe({
      next: () => { this.cerrando.set(false); this.finalizar(); },
      error: () => {
        this.cerrando.set(false);
        this.errorCierre.set('No se pudo cerrar la sesión. Intentá nuevamente.');
      },
    });
  }
}
