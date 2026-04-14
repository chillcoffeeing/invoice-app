import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-estado-vacio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-xl border border-dashed border-border bg-bg-surface px-6 py-14 text-center">
      <svg
        class="mx-auto h-28 w-28 text-brand"
        viewBox="0 0 200 160"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="40" y="20" width="100" height="120" rx="8" fill="var(--brand-soft)" stroke="currentColor" />
        <path d="M58 46h64M58 66h64M58 86h50M58 106h32" />
        <circle cx="150" cy="110" r="24" fill="var(--bg-surface)" stroke="currentColor" />
        <path d="M138 110l8 8 16-16" />
      </svg>
      <h2 class="mt-5 text-lg font-semibold text-fg-primary">{{ titulo() }}</h2>
      <p class="mt-1.5 text-sm text-fg-muted">{{ mensaje() }}</p>
      <div class="mt-5">
        <ng-content />
      </div>
    </div>
  `,
})
export class EstadoVacio {
  readonly titulo = input<string>('Aún no hay nada aquí');
  readonly mensaje = input<string>('Crea algo para empezar.');
}
