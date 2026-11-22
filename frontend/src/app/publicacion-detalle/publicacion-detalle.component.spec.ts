import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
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
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(`${API_BASE_URL}/autenticacion/mi-perfil`).flush({ id: 'yo', perfil: 'usuario' });
    http.expectOne(url).flush({ titulo: 'Mi título', cuerpo: 'Mi contenido', autor: 'ana', autorId: 'yo', creadoEn: '2026-01-01' });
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

  it('permite eliminar al autor o administrador, pero no a otro usuario común', () => {
    const componente = fixture.componentInstance;
    expect(fixture.nativeElement.querySelector('.delete-post')).not.toBeNull();
    componente.usuarioId = 'otro';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.delete-post')).toBeNull();
    componente.esAdministrador = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.delete-post')).not.toBeNull();
  });

  it('cancelar el modal no elimina la publicación', async () => {
    fixture.nativeElement.querySelector('.delete-post').click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).not.toBeNull();
    const cancelar = [...fixture.nativeElement.querySelectorAll('.delete-dialog button')].find((boton: any) => boton.textContent.trim() === 'Cancelar');
    cancelar.click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    http.expectNone(url);
  });

  it('al confirmar elimina una sola vez y vuelve al listado', () => {
    const componente = fixture.componentInstance;
    componente.confirmarEliminacion = true;
    componente.eliminarPublicacion();
    componente.eliminarPublicacion();
    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush({ mensaje: 'Publicación eliminada.' });
    expect(componente.publicacion).toBeUndefined();
    expect(componente.comentarios).toHaveLength(0);
    expect(TestBed.inject(Router).navigateByUrl).toHaveBeenCalledWith('/publicaciones');
  });

  it('conserva la publicación y permite reintentar si falla la eliminación', () => {
    const componente = fixture.componentInstance;
    componente.confirmarEliminacion = true;
    componente.eliminarPublicacion();
    http.expectOne(url).flush({}, { status: 500, statusText: 'Error' });
    expect(componente.publicacion?.titulo).toBe('Mi título');
    expect(componente.confirmarEliminacion).toBe(true);
    expect(componente.eliminando).toBe(false);
    expect(componente.errorEliminacion).toContain('No se pudo eliminar');
    expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
  });
});
