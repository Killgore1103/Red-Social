import { TestBed } from '@angular/core/testing';
import { PublicacionComponent } from './publicacion.component';
import { provideRouter } from '@angular/router';

describe('Permisos del botón Eliminar', () => {
  it.each([
    { usuarioId: 'autor', administrador: false, visible: true },
    { usuarioId: 'otro', administrador: false, visible: false },
    { usuarioId: 'admin', administrador: true, visible: true },
  ])('muestra el botón según autor o administrador: %j', ({ usuarioId, administrador, visible }) => {
    TestBed.configureTestingModule({ imports: [PublicacionComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PublicacionComponent);
    fixture.componentRef.setInput('publicacion', {
      id: 'post-1', titulo: 'Publicación', autor: 'Ana', autorId: 'autor',
      fecha: 'Hoy', mensaje: 'Contenido de prueba', cantidadLikes: 0, meGusta: false,
    });
    fixture.componentRef.setInput('usuarioId', usuarioId);
    fixture.componentRef.setInput('esAdministrador', administrador);
    fixture.detectChanges();
    const boton = [...fixture.nativeElement.querySelectorAll('button')]
      .find((elemento: any) => elemento.textContent.trim() === 'Eliminar');
    expect(Boolean(boton)).toBe(visible);
    if (boton) {
      const emitir = vi.spyOn(fixture.componentInstance.eliminar, 'emit');
      boton.click();
      expect(emitir).toHaveBeenCalledWith('post-1');
    }
  });
});
