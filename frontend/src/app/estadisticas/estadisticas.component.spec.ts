import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EstadisticasComponent } from './estadisticas.component';
import { API_BASE_URL } from '../config/api';

describe('Gráfico de publicaciones por usuario', () => {
  const url = `${API_BASE_URL}/estadisticas/publicaciones-por-usuario`;
  beforeEach(() => TestBed.configureTestingModule({ imports: [EstadisticasComponent], providers: [provideHttpClient(), provideHttpClientTesting()] }));
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  function comentarios(dias: unknown[] = [], publicaciones: unknown[] = []) {
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(p => p.url.endsWith('/comentarios-por-dia')).flush(dias);
    http.expectOne(p => p.url.endsWith('/comentarios-por-publicacion')).flush(publicaciones);
  }

  it('muestra barras, etiquetas y cantidades, y envía el período elegido', async () => {
    const fixture = TestBed.createComponent(EstadisticasComponent);
    fixture.componentInstance.periodo.setValue({ desde: '2026-11-01', hasta: '2026-11-10' });
    fixture.detectChanges();
    const peticion = TestBed.inject(HttpTestingController).expectOne(p => p.url === url);
    expect(peticion.request.params.get('desde')).toBe('2026-11-01');
    expect(peticion.request.params.get('hasta')).toBe('2026-11-10');
    peticion.flush([
      { usuarioId: '1', nombreUsuario: 'ana', cantidad: 2 },
      { usuarioId: '2', nombreUsuario: 'juan', cantidad: 4 },
    ]);
    comentarios();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('@ana');
    expect(fixture.nativeElement.textContent).toContain('6 publicaciones');
    expect(fixture.nativeElement.querySelectorAll('.bar')[0].style.width).toBe('50%');
    expect(fixture.nativeElement.querySelectorAll('.bar')[1].style.width).toBe('100%');
  });

  it('rechaza fechas invertidas y permite reintentar una consulta fallida', () => {
    const componente = TestBed.createComponent(EstadisticasComponent).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    componente.periodo.setValue({ desde: '2026-11-10', hasta: '2026-11-01' });
    componente.consultar();
    http.expectNone(p => p.url === url);
    expect(componente.error).toContain('desde no puede');
    componente.periodo.controls.hasta.setValue('2026-11-11');
    componente.consultar();
    componente.consultar();
    http.expectOne(p => p.url.endsWith('/comentarios-por-dia'));
    http.expectOne(p => p.url.endsWith('/comentarios-por-publicacion'));
    http.expectOne(p => p.url === url).flush({}, { status: 500, statusText: 'Error' });
    expect(componente.cargando).toBe(false);
    componente.consultar();
    http.expectOne(p => p.url === url).flush([{ usuarioId: '1', nombreUsuario: 'ana', cantidad: 0 }]);
    comentarios();
    expect(componente.total).toBe(0);
    expect(componente.maximo).toBe(1);
    expect(componente.error).toBe('');
  });

  it('muestra la línea de un solo día y la distribución por publicación con cantidades exactas', async () => {
    const fixture = TestBed.createComponent(EstadisticasComponent);
    fixture.componentInstance.periodo.setValue({ desde: '2026-11-10', hasta: '2026-11-10' });
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne(p => p.url === url).flush([]);
    comentarios([{ fecha: '2026-11-10', cantidad: 3 }], [
      { publicacionId: '1', titulo: 'Primera', cantidad: 1 },
      { publicacionId: '2', titulo: 'Segunda', cantidad: 2 },
    ]);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('circle')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('.donut-legend li')).toHaveLength(2);
    expect(fixture.nativeElement.querySelector('.donut-legend').textContent).toContain('Segunda');
    expect(fixture.componentInstance.totalComentarios).toBe(3);
    expect(fixture.componentInstance.fondoDona).toContain('conic-gradient');
    expect(fixture.componentInstance.fondoDona).toContain('100%');
  });
});
