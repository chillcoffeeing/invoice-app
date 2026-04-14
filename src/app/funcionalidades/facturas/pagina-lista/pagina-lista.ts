import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FacturasServicio } from '../../../nucleo/servicios/facturas.servicio';
import { EtiquetaEstado } from '../../../compartido/etiqueta-estado/etiqueta-estado';
import { EstadoVacio } from '../../../compartido/estado-vacio/estado-vacio';
import { Skeleton } from '../../../compartido/skeleton/skeleton';
import {
  formatearFecha,
  formatearMoneda,
} from '../../../nucleo/utilidades/formato';
import { EstadoFactura } from '../../../nucleo/modelos/factura.modelo';

@Component({
  selector: 'app-pagina-lista',
  imports: [RouterLink, EtiquetaEstado, EstadoVacio, Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl">
      <header class="flex items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight text-fg-primary md:text-display">
            Facturas
          </h1>
          <p class="mt-2 text-base text-fg-muted">
            @if (servicio.facturasFiltradas().length === 0) {
              No hay facturas
            } @else {
              {{ servicio.facturasFiltradas().length }}
              @if (servicio.facturasFiltradas().length === 1) { factura } @else { facturas }
            }
          </p>
        </div>
        <div class="flex items-center gap-2">
          <div class="relative">
            <button
              type="button"
              class="flex items-center gap-2 rounded-md border border-border bg-bg-surface px-3 py-2 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover"
              (click)="mostrarFiltro.update((v) => !v)"
              aria-haspopup="true"
            >
              <i class="ph-duotone ph-funnel"></i>
              <span class="hidden sm:inline">Filtrar</span>
              @if (servicio.filtros().size > 0) {
                <span
                  class="rounded-pill bg-brand-soft px-1.5 text-xs font-semibold text-brand"
                >{{ servicio.filtros().size }}</span>
              }
            </button>
            @if (mostrarFiltro()) {
              <div
                class="absolute right-0 top-full z-10 mt-2 w-52 rounded-lg border border-border bg-bg-popover p-2 shadow-lg"
              >
                @for (opcion of opciones; track opcion.valor) {
                  <label
                    class="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover"
                  >
                    <input
                      type="checkbox"
                      [checked]="servicio.filtros().has(opcion.valor)"
                      (change)="servicio.alternarFiltro(opcion.valor)"
                      class="h-4 w-4 accent-brand"
                    />
                    {{ opcion.etiqueta }}
                  </label>
                }
              </div>
            }
          </div>
          <a
            routerLink="/facturas/nueva"
            class="flex items-center gap-2 rounded-md bg-brand px-3 py-2 text-sm font-medium text-fg-onbrand shadow-sm transition hover:bg-brand-hover"
          >
            <i class="ph-duotone ph-plus"></i>
            <span>Nueva</span>
          </a>
        </div>
      </header>

      <section class="mt-6">
        @if (servicio.cargando()) {
          <div class="overflow-hidden rounded-xl border border-border bg-bg-surface">
            @for (_ of [1,2,3,4]; track _) {
              <div class="border-b border-border px-5 py-5 last:border-b-0">
                <app-skeleton alto="20px" />
              </div>
            }
          </div>
        } @else if (servicio.facturasFiltradas().length === 0) {
          <app-estado-vacio
            titulo="Aún no hay nada aquí"
            mensaje="Crea tu primera factura para empezar."
          >
            <a
              routerLink="/facturas/nueva"
              class="inline-flex items-center gap-2 rounded-md bg-brand px-3 py-2 text-sm font-medium text-fg-onbrand transition hover:bg-brand-hover"
            >
              <i class="ph-duotone ph-plus"></i> Nueva factura
            </a>
          </app-estado-vacio>
        } @else {
          <div class="overflow-hidden rounded-xl border border-border bg-bg-surface">
            <div class="hidden grid-cols-[120px_1fr_140px_140px_auto] gap-4 border-b border-border px-5 py-3 text-xs font-semibold uppercase tracking-wide text-fg-muted md:grid">
              <span>ID</span>
              <span>Cliente</span>
              <span>Vencimiento</span>
              <span class="text-right">Total</span>
              <span class="text-right">Estado</span>
            </div>
            @for (f of servicio.facturasFiltradas(); track f.id) {
              <a
                [routerLink]="['/facturas', f.id]"
                class="grid grid-cols-2 items-center gap-3 border-b border-border px-6 py-5 transition last:border-b-0 hover:bg-bg-hover md:grid-cols-[140px_1fr_160px_160px_auto] md:gap-4"
              >
                <span class="text-base font-mono font-semibold text-fg-primary">
                  {{ f.id }}
                </span>
                <span class="justify-self-end truncate text-base text-fg-secondary md:order-none md:justify-self-start">
                  {{ f.clienteNombre || '—' }}
                </span>
                <span class="text-sm text-fg-muted md:order-none">
                  {{ formatearFecha(f.fechaVencimiento) }}
                </span>
                <span class="justify-self-end text-lg font-semibold tabular-nums text-fg-primary md:order-none">
                  {{ formatearMoneda(f.total) }}
                </span>
                <span class="col-span-2 justify-self-start md:col-span-1 md:order-none md:justify-self-end">
                  <app-etiqueta-estado [estado]="f.estado" />
                </span>
              </a>
            }
          </div>
        }
      </section>
    </div>
  `,
})
export class PaginaLista implements OnInit {
  protected servicio = inject(FacturasServicio);
  protected mostrarFiltro = signal(false);
  protected opciones: Array<{ valor: EstadoFactura; etiqueta: string }> = [
    { valor: 'BORRADOR', etiqueta: 'Borrador' },
    { valor: 'PENDIENTE', etiqueta: 'Pendiente' },
    { valor: 'PAGADA', etiqueta: 'Pagada' },
  ];

  protected formatearMoneda = formatearMoneda;
  protected formatearFecha = formatearFecha;

  ngOnInit() {
    this.servicio.cargar().subscribe();
  }
}
