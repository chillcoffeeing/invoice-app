import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { EstadoFactura } from '../../nucleo/modelos/factura.modelo';
import { etiquetaEstado } from '../../nucleo/utilidades/formato';

@Component({
  selector: 'app-etiqueta-estado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide"
      [style.background]="bg()"
      [style.color]="fg()"
      [style.borderColor]="fg()"
      style="border-color: transparent"
    >
      <span class="h-1.5 w-1.5 rounded-full" [style.background]="fg()"></span>
      {{ texto() }}
    </span>
  `,
})
export class EtiquetaEstado {
  readonly estado = input.required<EstadoFactura>();
  readonly texto = computed(() => etiquetaEstado(this.estado()));
  readonly fg = computed(() => {
    const e = this.estado();
    return e === 'BORRADOR'
      ? 'var(--estado-borrador)'
      : e === 'PENDIENTE'
        ? 'var(--estado-pendiente)'
        : 'var(--estado-pagada)';
  });
  readonly bg = computed(() => {
    const e = this.estado();
    return e === 'BORRADOR'
      ? 'var(--estado-borrador-bg)'
      : e === 'PENDIENTE'
        ? 'var(--estado-pendiente-bg)'
        : 'var(--estado-pagada-bg)';
  });
}
