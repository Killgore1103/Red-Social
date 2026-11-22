import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { API_BASE_URL } from '../config/api';
import { forkJoin } from 'rxjs';
import { CantidadComentariosPipe } from '../pipes/cantidad-comentarios.pipe';

interface PublicacionesPorUsuario { usuarioId: string; nombreUsuario: string; cantidad: number; }
interface ComentariosPorDia { fecha: string; cantidad: number; }
interface ComentariosPorPublicacion { publicacionId: string; titulo: string; cantidad: number; }

@Component({
  selector: 'app-estadisticas', standalone: true, imports: [CommonModule, ReactiveFormsModule, CantidadComentariosPipe],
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
  dias: ComentariosPorDia[] = [];
  publicacionesComentadas: Array<ComentariosPorPublicacion & { color: string }> = [];
  totalComentarios = 0;
  totalComentariosPorPublicacion = 0;
  maximoComentarios = 1;
  puntosLinea = '';
  fondoDona = '';
  readonly colores = ['#293a32', '#8b2b28', '#89743d', '#4f7473', '#75617d', '#ab613e', '#607c43', '#536189'];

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
    const params = { desde, hasta };
    forkJoin({
      publicaciones: this.http.get<PublicacionesPorUsuario[]>(`${API_BASE_URL}/estadisticas/publicaciones-por-usuario`, { params }),
      dias: this.http.get<ComentariosPorDia[]>(`${API_BASE_URL}/estadisticas/comentarios-por-dia`, { params }),
      comentarios: this.http.get<ComentariosPorPublicacion[]>(`${API_BASE_URL}/estadisticas/comentarios-por-publicacion`, { params }),
    }).subscribe({
      next: ({ publicaciones: datos, dias, comentarios }) => {
        this.datos = datos;
        this.total = datos.reduce((suma, usuario) => suma + usuario.cantidad, 0);
        this.maximo = Math.max(1, ...datos.map(usuario => usuario.cantidad));
        this.dias = dias;
        this.totalComentarios = dias.reduce((suma, dia) => suma + dia.cantidad, 0);
        this.maximoComentarios = Math.max(1, ...dias.map(dia => dia.cantidad));
        this.puntosLinea = dias.map((dia, indice) => `${dias.length === 1 ? 300 : 30 + indice / (dias.length - 1) * 540},${180 - dia.cantidad / this.maximoComentarios * 150}`).join(' ');
        this.publicacionesComentadas = comentarios.map((publicacion, indice) => ({ ...publicacion, color: this.colores[indice % this.colores.length] }));
        this.totalComentariosPorPublicacion = comentarios.reduce((suma, publicacion) => suma + publicacion.cantidad, 0);
        let acumulado = 0;
        const segmentos = this.publicacionesComentadas.map(publicacion => {
          const desde = acumulado / this.totalComentariosPorPublicacion * 100;
          acumulado += publicacion.cantidad;
          const hasta = acumulado / this.totalComentariosPorPublicacion * 100;
          return `${publicacion.color} ${desde}% ${hasta}%`;
        });
        this.fondoDona = this.totalComentariosPorPublicacion ? `conic-gradient(${segmentos.join(',')})` : '#cdd2c4';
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
