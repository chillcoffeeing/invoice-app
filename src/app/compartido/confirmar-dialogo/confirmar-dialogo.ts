import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'app-confirmar-dialogo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-bg-overlay p-4 backdrop-blur-sm"
      (click)="cancelar.emit()"
    >
      <div
        class="w-full max-w-md rounded-xl border border-border bg-bg-popover p-6 shadow-lg"
        (click)="$event.stopPropagation()"
      >
        <div class="flex items-start gap-4">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger">
            <i class="ph-duotone ph-warning"></i>
          </div>
          <div class="min-w-0 flex-1">
            <h2 class="text-lg font-semibold text-fg-primary">{{ titulo() }}</h2>
            <p class="mt-1.5 text-sm text-fg-muted">{{ mensaje() }}</p>
          </div>
        </div>
        <div class="mt-6 flex justify-end gap-2">
          <button
            type="button"
            class="rounded-md border border-border bg-bg-surface px-4 py-2 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover"
            (click)="cancelar.emit()"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="rounded-md bg-danger px-4 py-2 text-sm font-medium text-fg-ondanger transition hover:bg-danger-hover"
            (click)="confirmar.emit()"
          >
            {{ etiquetaConfirmar() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmarDialogo {
  readonly titulo = input<string>('Confirmar');
  readonly mensaje = input<string>('¿Estás seguro?');
  readonly etiquetaConfirmar = input<string>('Eliminar');
  readonly confirmar = output<void>();
  readonly cancelar = output<void>();
}
