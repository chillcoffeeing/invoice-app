import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FacturasServicio } from '../../../nucleo/servicios/facturas.servicio';
import { Factura } from '../../../nucleo/modelos/factura.modelo';
import { EtiquetaEstado } from '../../../compartido/etiqueta-estado/etiqueta-estado';
import { ConfirmarDialogo } from '../../../compartido/confirmar-dialogo/confirmar-dialogo';
import {
  formatearFecha,
  formatearMoneda,
} from '../../../nucleo/utilidades/formato';
import { celebrarPago } from '../../../nucleo/utilidades/confetti';

@Component({
  selector: 'app-pagina-detalle',
  imports: [RouterLink, EtiquetaEstado, ConfirmarDialogo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-4xl">
      <button
        type="button"
        (click)="volver()"
        class="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted transition hover:text-fg-primary"
      >
        <i class="ph-duotone ph-arrow-left"></i> Volver
      </button>

      @if (factura(); as f) {
        <div
          class="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-bg-surface px-5 py-3"
        >
          <div class="flex items-center gap-3">
            <span class="text-sm text-fg-muted">Estado</span>
            <app-etiqueta-estado [estado]="f.estado" />
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              (click)="imprimir()"
              class="flex items-center gap-1.5 rounded-md border border-border bg-bg-surface px-3 py-1.5 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover"
              title="Imprimir o guardar como PDF"
            >
              <i class="ph-duotone ph-printer"></i> PDF
            </button>
            <button
              type="button"
              (click)="enviar(f)"
              [disabled]="enviando()"
              class="flex items-center gap-1.5 rounded-md border border-border bg-bg-surface px-3 py-1.5 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover disabled:opacity-60"
              [title]="tituloEnviar(f)"
            >
              <i class="ph-duotone ph-paper-plane-tilt"></i>
              {{ enviando() ? 'Enviando…' : 'Enviar' }}
            </button>
            <a
              [routerLink]="['/facturas', f.id, 'editar']"
              class="flex items-center gap-1.5 rounded-md border border-border bg-bg-surface px-3 py-1.5 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover"
            >
              <i class="ph-duotone ph-pencil-simple"></i> Editar
            </a>
            <button
              type="button"
              (click)="pedirEliminar.set(true)"
              class="flex items-center gap-1.5 rounded-md bg-danger px-3 py-1.5 text-sm font-medium text-fg-ondanger transition hover:bg-danger-hover"
            >
              <i class="ph-duotone ph-trash"></i> Eliminar
            </button>
            @if (f.estado !== 'PAGADA') {
              <button
                type="button"
                (click)="pagar(f.id)"
                class="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-fg-onbrand transition hover:bg-brand-hover"
              >
                <i class="ph-duotone ph-check-circle"></i> Marcar pagada
              </button>
            }
          </div>
        </div>

        <article class="mt-4 overflow-hidden rounded-xl border border-border bg-bg-surface">
          <header class="flex flex-wrap items-start justify-between gap-6 p-6 md:p-8">
            <div>
              <h1 class="font-mono text-2xl font-semibold tracking-tight text-fg-primary">
                {{ f.id }}
              </h1>
              <p class="mt-2 text-base text-fg-muted">{{ f.descripcion || '—' }}</p>
            </div>
            <address class="text-right text-sm not-italic leading-relaxed text-fg-muted">
              <p>{{ f.remitenteCalle }}</p>
              <p>{{ f.remitenteCiudad }}</p>
              <p>{{ f.remitenteCP }}</p>
              <p>{{ f.remitentePais }}</p>
            </address>
          </header>

          <div class="grid grid-cols-2 gap-6 border-t border-border px-6 py-6 md:grid-cols-3 md:px-8">
            <div>
              <p class="text-xs font-medium uppercase tracking-wide text-fg-muted">Emisión</p>
              <p class="mt-2 text-base font-semibold text-fg-primary">
                {{ formatearFecha(f.fechaEmision) }}
              </p>
              <p class="mt-5 text-xs font-medium uppercase tracking-wide text-fg-muted">Vencimiento</p>
              <p class="mt-2 text-base font-semibold text-fg-primary">
                {{ formatearFecha(f.fechaVencimiento) }}
              </p>
            </div>
            <div>
              <p class="text-xs font-medium uppercase tracking-wide text-fg-muted">Facturar a</p>
              <p class="mt-2 text-base font-semibold text-fg-primary">
                {{ f.clienteNombre || '—' }}
              </p>
              <address class="mt-1 text-sm not-italic leading-relaxed text-fg-muted">
                <p>{{ f.clienteCalle }}</p>
                <p>{{ f.clienteCiudad }}</p>
                <p>{{ f.clienteCP }}</p>
                <p>{{ f.clientePais }}</p>
              </address>
            </div>
            <div>
              <p class="text-xs font-medium uppercase tracking-wide text-fg-muted">Email</p>
              <p class="mt-2 text-base font-semibold text-fg-primary wrap-break-word">
                {{ f.clienteEmail || '—' }}
              </p>
            </div>
          </div>

          <div class="border-t border-border bg-bg-elevated">
            <div class="hidden grid-cols-12 gap-4 px-6 pt-5 pb-2 text-xs font-semibold uppercase tracking-wide text-fg-muted md:grid">
              <span class="col-span-5">Artículo</span>
              <span class="col-span-2 text-center">Cant.</span>
              <span class="col-span-2 text-right">Precio</span>
              <span class="col-span-3 text-right">Total</span>
            </div>
            @for (a of f.articulos; track a.id) {
              <div class="grid grid-cols-12 gap-4 px-6 py-3 text-sm">
                <span class="col-span-8 font-medium text-fg-primary md:col-span-5">{{ a.nombre }}</span>
                <span class="col-span-2 text-center text-fg-muted">{{ a.cantidad }}</span>
                <span class="col-span-2 hidden text-right text-fg-muted md:block">
                  {{ formatearMoneda(a.precio) }}
                </span>
                <span class="col-span-4 text-right font-semibold tabular-nums text-fg-primary md:col-span-3">
                  {{ formatearMoneda(a.total) }}
                </span>
              </div>
            }
          </div>
          <div
            class="flex items-center justify-between border-t border-border px-6 py-5"
            style="background: var(--fg-primary); color: var(--bg-surface);"
          >
            <span class="text-base">Total a pagar</span>
            <span class="text-3xl font-semibold tabular-nums">{{ formatearMoneda(f.total) }}</span>
          </div>
        </article>

        <section class="no-print mt-4 rounded-xl border border-border bg-bg-surface p-5">
          <h2 class="flex items-center gap-2 text-sm font-semibold text-fg-primary">
            <i class="ph-duotone ph-clock-counter-clockwise text-brand"></i> Actividad
          </h2>
          <ol class="mt-4 space-y-4">
            <li class="flex gap-3">
              <span class="mt-1 flex h-3 w-3 shrink-0 rounded-full border-2 border-brand bg-bg-surface"></span>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-fg-primary">Creada</p>
                <p class="text-xs text-fg-muted">{{ formatearFecha(f.creadaEn) }}</p>
              </div>
            </li>
            @if (f.actualizadaEn && f.actualizadaEn !== f.creadaEn) {
              <li class="flex gap-3">
                <span class="mt-1 flex h-3 w-3 shrink-0 rounded-full border-2 border-warning bg-bg-surface"></span>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-fg-primary">Actualizada</p>
                  <p class="text-xs text-fg-muted">{{ formatearFecha(f.actualizadaEn) }}</p>
                </div>
              </li>
            }
            @if (f.estado === 'PENDIENTE') {
              <li class="flex gap-3">
                <span
                  class="mt-1 flex h-3 w-3 shrink-0 rounded-full border-2 bg-bg-surface"
                  style="border-color: var(--estado-pendiente)"
                ></span>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-fg-primary">Pendiente de pago</p>
                  <p class="text-xs text-fg-muted">Vence {{ formatearFecha(f.fechaVencimiento) }}</p>
                </div>
              </li>
            }
            @if (f.fechaEnviada) {
              <li class="flex gap-3">
                <span class="mt-1 flex h-3 w-3 shrink-0 rounded-full border-2 border-brand bg-bg-surface"></span>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-fg-primary">Enviada al cliente</p>
                  <p class="text-xs text-fg-muted">{{ formatearFecha(f.fechaEnviada) }}</p>
                </div>
              </li>
            }
            @if (f.fechaPagada) {
              <li class="flex gap-3">
                <span class="mt-1 flex h-3 w-3 shrink-0 rounded-full border-2 border-success bg-bg-surface"></span>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-success">Pagada</p>
                  <p class="text-xs text-fg-muted">{{ formatearFecha(f.fechaPagada) }}</p>
                </div>
              </li>
            }
          </ol>
        </section>

        @if (aviso(); as a) {
          <div
            class="mt-3 flex items-center gap-2 rounded-md border px-4 py-3 text-sm"
            [class.border-success]="a.tipo === 'ok'"
            [class.text-success]="a.tipo === 'ok'"
            [class.border-danger]="a.tipo === 'error'"
            [class.text-danger]="a.tipo === 'error'"
          >
            <i
              class="ph-duotone"
              [class.ph-check-circle]="a.tipo === 'ok'"
              [class.ph-warning-circle]="a.tipo === 'error'"
            ></i>
            {{ a.texto }}
          </div>
        }

        @if (pedirEliminar()) {
          <app-confirmar-dialogo
            titulo="Eliminar factura"
            [mensaje]="'¿Seguro que quieres eliminar la factura ' + f.id + '? Esta acción no se puede deshacer.'"
            (confirmar)="eliminar(f.id)"
            (cancelar)="pedirEliminar.set(false)"
          />
        }
      } @else if (error()) {
        <p class="flex items-center gap-2 text-sm text-danger">
          <i class="ph-duotone ph-warning-circle"></i>{{ error() }}
        </p>
      } @else {
        <p class="flex items-center gap-2 text-sm text-fg-muted">
          <i class="ph-duotone ph-spinner-gap animate-spin"></i> Cargando…
        </p>
      }
    </div>
  `,
})
export class PaginaDetalle implements OnInit {
  private servicio = inject(FacturasServicio);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly factura = signal<Factura | null>(null);
  readonly error = signal<string | null>(null);
  readonly pedirEliminar = signal(false);
  readonly enviando = signal(false);
  readonly aviso = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  protected formatearFecha = formatearFecha;
  protected formatearMoneda = formatearMoneda;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.servicio.obtener(id).subscribe({
      next: (f) => this.factura.set(f),
      error: () => this.error.set('No se pudo cargar la factura'),
    });
  }

  pagar(id: string) {
    this.servicio.marcarPagada(id).subscribe((f) => {
      this.factura.set(f);
      celebrarPago();
    });
  }

  imprimir() {
    window.print();
  }

  tituloEnviar(f: Factura): string {
    return f.clienteEmail
      ? `Enviar por email a ${f.clienteEmail}`
      : 'La factura no tiene email de cliente';
  }

  enviar(f: Factura) {
    if (!f.clienteEmail) {
      this.aviso.set({
        tipo: 'error',
        texto: 'Añade un email de cliente antes de enviar.',
      });
      return;
    }
    this.enviando.set(true);
    this.aviso.set(null);
    this.servicio.enviar(f.id).subscribe({
      next: (actual) => {
        this.enviando.set(false);
        this.factura.set(actual);
        this.aviso.set({
          tipo: 'ok',
          texto: `Factura enviada a ${f.clienteEmail}`,
        });
      },
      error: (e) => {
        this.enviando.set(false);
        const msg = e?.error?.message ?? 'No se pudo enviar el correo';
        this.aviso.set({
          tipo: 'error',
          texto: Array.isArray(msg) ? msg.join(', ') : String(msg),
        });
      },
    });
  }

  eliminar(id: string) {
    this.servicio.eliminar(id).subscribe(() => {
      this.pedirEliminar.set(false);
      this.router.navigate(['/facturas']);
    });
  }

  volver() {
    this.router.navigate(['/facturas']);
  }
}
