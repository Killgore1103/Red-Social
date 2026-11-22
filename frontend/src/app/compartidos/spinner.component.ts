import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-spinner', standalone: true,
  host: { '[class.pantalla-completa]': 'pantallaCompleta' },
  template: '<div role="status" aria-live="polite"><span class="spinner" aria-hidden="true"></span><span>{{ mensaje }}</span></div>',
  styles: `
    :host { position: fixed; top: 5rem; left: 50%; transform: translateX(-50%); z-index: 200; pointer-events: none; }
    :host(.pantalla-completa) { inset: 0; transform: none; display: grid; place-items: center; padding: 1rem; background: #101814d9; pointer-events: auto; cursor: progress; }
    div { display: flex; align-items: center; gap: 0.7rem; background: #e5e3d8; color: #292f2c; border: 1px solid #a8ada1; border-top: 3px solid #8b2b28; padding: 0.8rem 1.2rem; box-shadow: 4px 4px #101814; font: 0.8rem 'Courier New', monospace; }
    .spinner { width: 24px; height: 24px; border: 3px solid #a8ada1; border-top-color: #8b2b28; border-radius: 50%; animation: girar 0.8s linear infinite; }
    @keyframes girar { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
  `,
})
export class SpinnerComponent {
  @Input() mensaje = 'Cargando...';
  @Input() pantallaCompleta = false;
}
