import { AfterViewInit, Directive, ElementRef, HostListener, inject } from '@angular/core';

@Directive({ selector: 'textarea[appAutoajustar]', standalone: true })
export class AutoajustarDirective implements AfterViewInit {
  private readonly elemento = inject(ElementRef<HTMLTextAreaElement>);
  private alturaMinima = 0;

  ngAfterViewInit(): void {
    this.alturaMinima = this.elemento.nativeElement.offsetHeight;
    this.ajustar();
  }

  @HostListener('input') ajustar(): void {
    const campo = this.elemento.nativeElement;
    const borde = campo.offsetHeight - campo.clientHeight;
    campo.style.height = 'auto';
    campo.style.height = `${Math.max(this.alturaMinima, campo.scrollHeight + borde)}px`;
  }
}
