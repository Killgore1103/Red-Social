import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';

@Directive({ selector: '[appEnfocar]', standalone: true })
export class EnfocarDirective implements AfterViewInit {
  private readonly elemento = inject(ElementRef<HTMLInputElement | HTMLTextAreaElement>);

  ngAfterViewInit(): void {
    this.elemento.nativeElement.focus();
  }
}
