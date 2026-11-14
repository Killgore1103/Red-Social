import { Component } from '@angular/core';

@Component({
  selector: 'app-spinner', standalone: true,
  template: '<div role="status" aria-live="polite"><span class="spinner" aria-hidden="true"></span><span>Cargando...</span></div>',
  styles: `
    :host { position: fixed; top: 5rem; left: 50%; transform: translateX(-50%); z-index: 200; pointer-events: none; }
    div { display: flex; align-items: center; gap: 0.7rem; background: #172033; color: #f8fafc; border: 1px solid #64748b; padding: 0.8rem 1.2rem; border-radius: 14px; box-shadow: 0 6px 24px #0008; }
    .spinner { width: 24px; height: 24px; border: 3px solid #475569; border-top-color: #a78bfa; border-radius: 50%; animation: girar 0.8s linear infinite; }
    @keyframes girar { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
  `,
})
export class SpinnerComponent {}
