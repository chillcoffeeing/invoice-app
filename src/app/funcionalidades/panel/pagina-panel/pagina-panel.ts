import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FacturasServicio } from '../../../nucleo/servicios/facturas.servicio';
import { Skeleton } from '../../../compartido/skeleton/skeleton';
import { formatearMoneda } from '../../../nucleo/utilidades/formato';
import { EtiquetaEstado } from '../../../compartido/etiqueta-estado/etiqueta-estado';

interface Barra {
  etiqueta: string;
  valor: number;
}

@Component({
  selector: 'app-pagina-panel',
  imports: [RouterLink, Skeleton, EtiquetaEstado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl">
      <header class="flex items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight text-fg-primary md:text-display">
            Panel
          </h1>
          <p class="mt-2 text-base text-fg-muted">Resumen de tu actividad financiera.</p>
        </div>
        <a
          routerLink="/facturas/nueva"
          class="flex items-center gap-2 rounded-md bg-brand px-3 py-2 text-sm font-medium text-fg-onbrand transition hover:bg-brand-hover"
        >
          <i class="ph-duotone ph-plus"></i> Nueva factura
        </a>
      </header>

      <section class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
        @for (m of metricas(); track m.etiqueta) {
          <div class="rounded-xl border border-border bg-bg-surface p-5 transition hover:shadow-md">
            <div class="flex items-center justify-between">
              <p class="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                {{ m.etiqueta }}
              </p>
              <i class="ph-duotone {{ m.icono }} text-brand"></i>
            </div>
            @if (servicio.cargando()) {
              <div class="mt-3"><app-skeleton alto="36px" ancho="60%" /></div>
            } @else {
              <p class="mt-3 text-3xl font-semibold tabular-nums text-fg-primary">
                {{ m.valor }}
              </p>
            }
            @if (m.sub) {
              <p class="mt-1 text-sm text-fg-muted">{{ m.sub }}</p>
            }
          </div>
        }
      </section>

      <section class="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <div class="rounded-xl border border-border bg-bg-surface p-5">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-semibold text-fg-primary">Últimos 6 meses</h2>
            <span class="text-xs text-fg-muted">Facturado</span>
          </div>
          @if (servicio.cargando()) {
            <div class="mt-4 space-y-2">
              @for (_ of [1,2,3,4,5,6]; track _) {
                <app-skeleton alto="24px" />
              }
            </div>
          } @else {
            <div class="mt-6 flex h-48 items-end gap-3 px-2">
              @for (b of barras(); track b.etiqueta) {
                <div class="flex flex-1 flex-col items-center gap-2">
                  <div
                    class="relative w-full rounded-t-sm bg-brand/80 transition hover:bg-brand"
                    [style.height.%]="alturaRelativa(b.valor)"
                    [title]="formatearMoneda(b.valor)"
                  ></div>
                  <span class="text-[10px] font-medium uppercase tracking-wide text-fg-muted">
                    {{ b.etiqueta }}
                  </span>
                </div>
              }
            </div>
          }
        </div>

        <div class="rounded-xl border border-border bg-bg-surface p-5">
          <h2 class="text-sm font-semibold text-fg-primary">Últimas facturas</h2>
          <div class="mt-3 divide-y divide-border">
            @if (servicio.cargando()) {
              @for (_ of [1,2,3]; track _) {
                <div class="py-3"><app-skeleton alto="20px" /></div>
              }
            } @else if (ultimas().length === 0) {
              <p class="py-6 text-sm text-fg-muted">Sin facturas todavía.</p>
            } @else {
              @for (f of ultimas(); track f.id) {
                <a
                  [routerLink]="['/facturas', f.id]"
                  class="flex items-center justify-between gap-3 py-3 transition hover:bg-bg-hover hover:px-2 hover:-mx-2 rounded-md"
                >
                  <div class="min-w-0">
                    <p class="truncate text-sm font-medium text-fg-primary">
                      {{ f.clienteNombre || f.id }}
                    </p>
                    <p class="text-xs text-fg-muted">{{ formatearMoneda(f.total) }}</p>
                  </div>
                  <app-etiqueta-estado [estado]="f.estado" />
                </a>
              }
            }
          </div>
        </div>
      </section>
    </div>
  `,
})
export class PaginaPanel implements OnInit {
  protected servicio = inject(FacturasServicio);
  protected formatearMoneda = formatearMoneda;

  ngOnInit() {
    if (this.servicio.facturas().length === 0) {
      this.servicio.cargar().subscribe();
    }
  }

  readonly totalFacturado = computed(() =>
    this.servicio.facturas().reduce((a, f) => a + Number(f.total), 0),
  );
  readonly totalPendiente = computed(() =>
    this.servicio
      .facturas()
      .filter((f) => f.estado === 'PENDIENTE')
      .reduce((a, f) => a + Number(f.total), 0),
  );
  readonly totalPagado = computed(() =>
    this.servicio
      .facturas()
      .filter((f) => f.estado === 'PAGADA')
      .reduce((a, f) => a + Number(f.total), 0),
  );
  readonly clientes = computed(
    () =>
      new Set(
        this.servicio
          .facturas()
          .map((f) => f.clienteEmail)
          .filter(Boolean),
      ).size,
  );

  readonly metricas = computed(() => [
    {
      etiqueta: 'Facturado',
      icono: 'ph-chart-line-up',
      valor: formatearMoneda(this.totalFacturado()),
      sub: `${this.servicio.facturas().length} facturas`,
    },
    {
      etiqueta: 'Pendiente',
      icono: 'ph-hourglass-medium',
      valor: formatearMoneda(this.totalPendiente()),
      sub: 'Por cobrar',
    },
    {
      etiqueta: 'Pagado',
      icono: 'ph-check-circle',
      valor: formatearMoneda(this.totalPagado()),
      sub: 'Recibido',
    },
    {
      etiqueta: 'Clientes',
      icono: 'ph-users',
      valor: String(this.clientes()),
      sub: 'Únicos',
    },
  ]);

  readonly ultimas = computed(() => this.servicio.facturas().slice(0, 5));

  readonly barras = computed<Barra[]>(() => {
    const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const ahora = new Date();
    const resultado: Barra[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
      const etiqueta = meses[d.getMonth()];
      const siguiente = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const valor = this.servicio
        .facturas()
        .filter((f) => {
          const fecha = new Date(f.creadaEn);
          return fecha >= d && fecha < siguiente;
        })
        .reduce((a, f) => a + Number(f.total), 0);
      resultado.push({ etiqueta, valor });
    }
    return resultado;
  });

  alturaRelativa(v: number): number {
    const max = Math.max(...this.barras().map((b) => b.valor), 1);
    return Math.max((v / max) * 100, v > 0 ? 4 : 0);
  }
}
