import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { PublicacionDetalleComponent } from './publicacion-detalle.component';
import { API_BASE_URL } from '../config/api';

describe('Detalle y comentarios de una publicación', () => {
  const url = `${API_BASE_URL}/publicaciones/post-1`;
  const comentario = (id: number) => ({
    _id: String(id), autorId: id === 0 ? 'yo' : 'otro', autor: 'ana',
    texto: `Comentario ${id}`, creadoEn: '2026-01-01T12:00:00Z', modificado: false,
  });
  let fixture: ReturnType<typeof TestBed.createComponent<PublicacionDetalleComponent>>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PublicacionDetalleComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), {
        provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'post-1' }) } },
      }],
    });
    fixture = TestBed.createComponent(PublicacionDetalleComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(`${API_BASE_URL}/autenticacion/mi-perfil`).flush({ id: 'yo' });
    http.expectOne(url).flush({ titulo: 'Mi título', cuerpo: 'Mi contenido', autor: 'ana', creadoEn: '2026-01-01' });
    const pagina = http.expectOne((p) => p.url === `${url}/comentarios`);
    expect(pagina.request.params.get('limit')).toBe('5');
    pagina.flush({ comentarios: Array.from({ length: 5 }, (_, i) => comentario(i)), total: 7 });
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('muestra la publicación y agrega la segunda página sin perder la primera', () => {
    expect(fixture.nativeElement.textContent).toContain('Mi título');
    const boton = [...fixture.nativeElement.querySelectorAll('button')].find((b: any) => b.textContent.trim() === 'Cargar más');
    boton.click();
    const peticion = http.expectOne((p) => p.url === `${url}/comentarios`);
    expect(peticion.request.params.get('offset')).toBe('5');
    peticion.flush({ comentarios: [comentario(5), comentario(6)], total: 7 });
    fixture.detectChanges();
    expect(fixture.componentInstance.comentarios).toHaveLength(7);
    expect(fixture.nativeElement.textContent).toContain('Comentario 0');
    expect(fixture.nativeElement.textContent).toContain('Comentario 6');
    expect([...fixture.nativeElement.querySelectorAll('button')].some((b: any) => b.textContent.trim() === 'Cargar más')).toBe(false);
  });

  it('permite editar únicamente el comentario propio y muestra Editado', () => {
    const botones = [...fixture.nativeElement.querySelectorAll('button')].filter((b: any) => b.textContent.trim() === 'Editar');
    expect(botones).toHaveLength(1);
    botones[0].click();
    fixture.componentInstance.edicion.controls.texto.setValue('Texto corregido');
    fixture.componentInstance.guardarEdicion(fixture.componentInstance.comentarios[0]);
    const peticion = http.expectOne(`${url}/comentarios/0`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual({ texto: 'Texto corregido' });
    peticion.flush({});
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Texto corregido');
    expect(fixture.nativeElement.textContent).toContain('Editado');
  });

  it('rechaza comentarios vacíos y conserva el texto si falla el envío', () => {
    fixture.componentInstance.formulario.controls.texto.setValue('   ');
    fixture.componentInstance.comentar();
    http.expectNone(`${url}/comentarios`);
    fixture.componentInstance.formulario.controls.texto.setValue('Un comentario nuevo');
    fixture.componentInstance.comentar();
    http.expectOne(`${url}/comentarios`).flush({}, { status: 500, statusText: 'Error' });
    expect(fixture.componentInstance.formulario.controls.texto.value).toBe('Un comentario nuevo');
    expect(fixture.componentInstance.guardando).toBe(false);
  });
});
