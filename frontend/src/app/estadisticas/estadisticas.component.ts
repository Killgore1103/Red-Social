import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { API_BASE_URL } from '../config/api';

interface PublicacionesPorUsuario { usuarioId: string; nombreUsuario: string; cantidad: number; }

@Component({
  selector: 'app-estadisticas', standalone: true, imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './estadisticas.component.html', styleUrl: './estadisticas.component.scss',
})
export class EstadisticasComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly hoy = new Date();
  private readonly inicio = new Date(this.hoy.getTime() - 29 * 24 * 60 * 60 * 1000);
  readonly periodo = this.fb.nonNullable.group({
    desde: [this.inicio.toISOString().slice(0, 10), Validators.required],
    hasta: [this.hoy.toISOString().slice(0, 10), Validators.required],
  });
  datos: PublicacionesPorUsuario[] = [];
  cargando = false;
  error = '';
  total = 0;
  maximo = 1;
  periodoMostrado = '';

  ngOnInit(): void { this.consultar(); }

  consultar(): void {
    if (this.cargando) return;
    this.periodo.markAllAsTouched();
    const { desde, hasta } = this.periodo.getRawValue();
    if (this.periodo.invalid || desde > hasta) {
      this.error = 'Elegí ambas fechas; desde no puede ser posterior a hasta.';
      return;
    }
    this.cargando = true;
    this.error = '';
    this.datos = [];
    this.periodoMostrado = '';
    this.http.get<PublicacionesPorUsuario[]>(`${API_BASE_URL}/estadisticas/publicaciones-por-usuario`, { params: { desde, hasta } }).subscribe({
      next: datos => {
        this.datos = datos;
        this.total = datos.reduce((suma, usuario) => suma + usuario.cantidad, 0);
        this.maximo = Math.max(1, ...datos.map(usuario => usuario.cantidad));
        this.periodoMostrado = `${desde.split('-').reverse().join('/')} — ${hasta.split('-').reverse().join('/')}`;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.cargando = false;
        this.error = error.status === 403 ? 'Solo los administradores pueden consultar las estadísticas.' : 'No se pudieron cargar las estadísticas. Intentá nuevamente.';
        this.cdr.markForCheck();
      },
    });
  }
}
