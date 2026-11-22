import { Directive, ElementRef, HostListener, inject, Input } from '@angular/core';

@Directive({ selector: 'img[appImagenAlternativa]', standalone: true })
export class ImagenAlternativaDirective {
  private readonly elemento = inject(ElementRef<HTMLImageElement>);
  @Input() appImagenAlternativa = '/fantasma.ico';

  @HostListener('error') reemplazar(): void {
    const imagen = this.elemento.nativeElement;
    const alternativa = this.appImagenAlternativa || '/fantasma.ico';
    if (imagen.getAttribute('src') !== alternativa) {
      imagen.src = alternativa;
    }
  }
}
