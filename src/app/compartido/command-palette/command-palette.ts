import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { FacturasServicio } from '../../nucleo/servicios/facturas.servicio';
import { TemaServicio } from '../../nucleo/servicios/tema.servicio';
import { AuthServicio } from '../../nucleo/servicios/auth.servicio';

interface Comando {
  id: string;
  icono: string;
  titulo: string;
  atajo?: string;
  grupo: 'Navegación' | 'Acciones' | 'Facturas';
  accion: () => void;
}

@Component({
  selector: 'app-command-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (abierto()) {
      <div
        class="fixed inset-0 z-[60] flex items-start justify-center bg-bg-overlay p-4 pt-[12vh] backdrop-blur-sm"
        (click)="cerrar()"
      >
        <div
          class="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-bg-popover shadow-lg"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center gap-3 border-b border-border px-4 py-3">
            <i class="ph-duotone ph-magnifying-glass text-fg-muted"></i>
            <input
              #buscador
              type="text"
              [value]="query()"
              (input)="onInput($any($event.target).value)"
              (keydown)="onKey($event)"
              class="w-full bg-transparent text-sm text-fg-primary outline-none placeholder:text-fg-subtle"
              placeholder="Escribe un comando o busca una factura…"
            />
            <kbd class="hidden rounded-sm border border-border bg-bg-elevated px-1.5 py-0.5 text-[10px] font-semibold text-fg-muted md:block">
              ESC
            </kbd>
          </div>
          <div class="max-h-[50vh] overflow-y-auto py-1">
            @if (filtrados().length === 0) {
              <p class="px-4 py-8 text-center text-sm text-fg-muted">
                Sin resultados
              </p>
            } @else {
              @for (grupo of agrupados(); track grupo.nombre) {
                <div class="px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-fg-subtle">
                  {{ grupo.nombre }}
                </div>
                @for (c of grupo.items; track c.id; let i = $index) {
                  <button
                    type="button"
                    (click)="ejecutar(c)"
                    (mouseenter)="seleccionarPor(c)"
                    class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition"
                    [class.bg-bg-hover]="c.id === seleccionadoId()"
                    [class.text-fg-primary]="c.id === seleccionadoId()"
                    [class.text-fg-secondary]="c.id !== seleccionadoId()"
                  >
                    <i class="ph-duotone {{ c.icono }} text-brand"></i>
                    <span class="flex-1 truncate">{{ c.titulo }}</span>
                    @if (c.atajo) {
                      <kbd class="rounded-sm border border-border bg-bg-elevated px-1.5 py-0.5 text-[10px] font-semibold text-fg-muted">
                        {{ c.atajo }}
                      </kbd>
                    }
                  </button>
                }
              }
            }
          </div>
          <div class="flex items-center justify-between border-t border-border bg-bg-elevated px-3 py-2 text-[11px] text-fg-muted">
            <span class="flex items-center gap-2">
              <kbd class="rounded-sm border border-border bg-bg-surface px-1 py-0.5">↑↓</kbd>
              navegar
              <kbd class="rounded-sm border border-border bg-bg-surface px-1 py-0.5">↵</kbd>
              abrir
            </span>
            <span class="flex items-center gap-1">
              <kbd class="rounded-sm border border-border bg-bg-surface px-1 py-0.5">⌘K</kbd>
              abrir
            </span>
          </div>
        </div>
      </div>
    }
  `,
})
export class CommandPalette implements OnInit {
  private router = inject(Router);
  private facturas = inject(FacturasServicio);
  private tema = inject(TemaServicio);
  private auth = inject(AuthServicio);

  readonly abierto = signal(false);
  readonly query = signal('');
  readonly seleccionadoId = signal<string | null>(null);

  ngOnInit() {
    // precargar facturas para poder buscarlas
    if (this.facturas.facturas().length === 0) {
      this.facturas.cargar().subscribe();
    }
  }

  readonly comandos = computed<Comando[]>(() => {
    const base: Comando[] = [
      {
        id: 'nav-dashboard',
        icono: 'ph-chart-line',
        titulo: 'Ir al panel',
        grupo: 'Navegación',
        accion: () => this.router.navigateByUrl('/panel'),
      },
      {
        id: 'nav-facturas',
        icono: 'ph-list-bullets',
        titulo: 'Ir a facturas',
        grupo: 'Navegación',
        accion: () => this.router.navigateByUrl('/facturas'),
      },
      {
        id: 'nav-perfil',
        icono: 'ph-user-circle',
        titulo: 'Ir a mi perfil',
        grupo: 'Navegación',
        accion: () => this.router.navigateByUrl('/perfil'),
      },
      {
        id: 'acc-nueva',
        icono: 'ph-plus',
        titulo: 'Nueva factura',
        atajo: 'N',
        grupo: 'Acciones',
        accion: () => this.router.navigateByUrl('/facturas/nueva'),
      },
      {
        id: 'acc-tema',
        icono: this.tema.tema() === 'claro' ? 'ph-moon' : 'ph-sun',
        titulo:
          this.tema.tema() === 'claro'
            ? 'Activar modo oscuro'
            : 'Activar modo claro',
        grupo: 'Acciones',
        accion: () => this.tema.alternar(),
      },
      {
        id: 'acc-salir',
        icono: 'ph-sign-out',
        titulo: 'Cerrar sesión',
        grupo: 'Acciones',
        accion: () => this.auth.salir(),
      },
      ...this.facturas.facturas().map<Comando>((f) => ({
        id: `f-${f.id}`,
        icono: 'ph-receipt',
        titulo: `${f.id} · ${f.clienteNombre || 'Sin cliente'}`,
        grupo: 'Facturas',
        accion: () => this.router.navigate(['/facturas', f.id]),
      })),
    ];
    return base;
  });

  readonly filtrados = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.comandos();
    return this.comandos().filter((c) =>
      c.titulo.toLowerCase().includes(q),
    );
  });

  readonly agrupados = computed(() => {
    const grupos = new Map<string, Comando[]>();
    for (const c of this.filtrados()) {
      if (!grupos.has(c.grupo)) grupos.set(c.grupo, []);
      grupos.get(c.grupo)!.push(c);
    }
    return Array.from(grupos, ([nombre, items]) => ({ nombre, items }));
  });

  abrir() {
    this.abierto.set(true);
    this.query.set('');
    this.seleccionadoId.set(this.comandos()[0]?.id ?? null);
    queueMicrotask(() => {
      const el = document.querySelector<HTMLInputElement>(
        'app-command-palette input',
      );
      el?.focus();
    });
  }

  cerrar() {
    this.abierto.set(false);
  }

  onInput(valor: string) {
    this.query.set(valor);
    this.seleccionadoId.set(this.filtrados()[0]?.id ?? null);
  }

  seleccionarPor(c: Comando) {
    this.seleccionadoId.set(c.id);
  }

  onKey(ev: KeyboardEvent) {
    const lista = this.filtrados();
    if (lista.length === 0) return;
    const idx = lista.findIndex((c) => c.id === this.seleccionadoId());
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      this.seleccionadoId.set(lista[(idx + 1) % lista.length].id);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      this.seleccionadoId.set(
        lista[(idx - 1 + lista.length) % lista.length].id,
      );
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      const sel = lista.find((c) => c.id === this.seleccionadoId());
      if (sel) this.ejecutar(sel);
    } else if (ev.key === 'Escape') {
      this.cerrar();
    }
  }

  ejecutar(c: Comando) {
    this.cerrar();
    c.accion();
  }

  @HostListener('window:keydown', ['$event'])
  onGlobalKey(ev: KeyboardEvent) {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      this.abierto() ? this.cerrar() : this.abrir();
    }
  }
}
