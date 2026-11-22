import { computed, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CargaService {
  private readonly pendientes = signal(0);
  private readonly validaciones = signal(0);
  readonly cargando = computed(() => this.pendientes() > 0);
  readonly validando = computed(() => this.validaciones() > 0);

  iniciar(validacion = false): void {
    this.pendientes.update((cantidad) => cantidad + 1);
    if (validacion) this.validaciones.update((cantidad) => cantidad + 1);
  }
  terminar(validacion = false): void {
    this.pendientes.update((cantidad) => cantidad - 1);
    if (validacion) this.validaciones.update((cantidad) => cantidad - 1);
  }
}
