import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FacturasServicio } from '../../../nucleo/servicios/facturas.servicio';
import { AuthServicio } from '../../../nucleo/servicios/auth.servicio';
import {
  EstadoFactura,
  FacturaInput,
} from '../../../nucleo/modelos/factura.modelo';
import {
  fechaISO,
  formatearMoneda,
} from '../../../nucleo/utilidades/formato';

@Component({
  selector: 'app-pagina-formulario',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl">
      <button
        type="button"
        (click)="volver()"
        class="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted transition hover:text-fg-primary"
      >
        <i class="ph-duotone ph-arrow-left"></i> Volver
      </button>

      <h1 class="text-2xl font-semibold tracking-tight text-fg-primary">
        @if (idEditar()) {
          Editar <span class="font-mono text-fg-muted">{{ idEditar() }}</span>
        } @else {
          Nueva factura
        }
      </h1>

      <form [formGroup]="form" (ngSubmit)="$event.preventDefault()" class="mt-6 space-y-5">
        <fieldset class="rounded-xl border border-border bg-bg-surface p-5">
          <legend class="px-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <i class="ph-duotone ph-buildings"></i> Remitente
          </legend>
          @if (puedeUsarPerfil()) {
            <button
              type="button"
              (click)="usarMiRemitente()"
              class="mb-3 inline-flex items-center gap-1.5 rounded-md border border-border bg-bg-elevated px-2.5 py-1 text-xs font-medium text-fg-secondary transition hover:bg-bg-hover"
            >
              <i class="ph-duotone ph-identification-card"></i> Usar mi remitente
            </button>
          }
          <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label class="block md:col-span-3">
              <span class="text-xs font-medium text-fg-secondary">Dirección</span>
              <input formControlName="remitenteCalle" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">Ciudad</span>
              <input formControlName="remitenteCiudad" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">Código postal</span>
              <input formControlName="remitenteCP" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">País</span>
              <input formControlName="remitentePais" class="campo" />
            </label>
          </div>
        </fieldset>

        <fieldset class="rounded-xl border border-border bg-bg-surface p-5">
          <legend class="px-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <i class="ph-duotone ph-user"></i> Cliente
          </legend>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label class="block md:col-span-3">
              <span class="text-xs font-medium text-fg-secondary">Nombre</span>
              <input formControlName="clienteNombre" class="campo" />
            </label>
            <label class="block md:col-span-3">
              <span class="text-xs font-medium text-fg-secondary">Email</span>
              <input type="email" formControlName="clienteEmail" class="campo" />
            </label>
            <label class="block md:col-span-3">
              <span class="text-xs font-medium text-fg-secondary">Dirección</span>
              <input formControlName="clienteCalle" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">Ciudad</span>
              <input formControlName="clienteCiudad" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">Código postal</span>
              <input formControlName="clienteCP" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">País</span>
              <input formControlName="clientePais" class="campo" />
            </label>
          </div>
        </fieldset>

        <fieldset class="rounded-xl border border-border bg-bg-surface p-5">
          <legend class="px-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <i class="ph-duotone ph-calendar-blank"></i> Detalles
          </legend>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">Fecha de emisión</span>
              <input type="date" formControlName="fechaEmision" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">Plazo de pago</span>
              <select formControlName="plazoPagoDias" class="campo">
                <option [ngValue]="1">1 día</option>
                <option [ngValue]="7">7 días</option>
                <option [ngValue]="14">14 días</option>
                <option [ngValue]="30">30 días</option>
              </select>
            </label>
            <label class="block md:col-span-3">
              <span class="text-xs font-medium text-fg-secondary">Descripción</span>
              <input formControlName="descripcion" class="campo" placeholder="Ej. diseño de logo" />
            </label>
          </div>
        </fieldset>

        <fieldset class="rounded-xl border border-border bg-bg-surface p-5">
          <legend class="px-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <i class="ph-duotone ph-list-checks"></i> Artículos
          </legend>
          <div class="space-y-3" formArrayName="articulos">
            @for (ctrl of articulos.controls; track ctrl; let i = $index) {
              <div [formGroupName]="i" class="grid grid-cols-12 gap-2 items-end">
                <label class="col-span-12 md:col-span-5">
                  <span class="text-xs font-medium text-fg-secondary">Nombre</span>
                  <input formControlName="nombre" class="campo" />
                </label>
                <label class="col-span-3 md:col-span-2">
                  <span class="text-xs font-medium text-fg-secondary">Cant.</span>
                  <input type="number" min="1" formControlName="cantidad" class="campo" />
                </label>
                <label class="col-span-4 md:col-span-2">
                  <span class="text-xs font-medium text-fg-secondary">Precio</span>
                  <input type="number" min="0" step="0.01" formControlName="precio" class="campo" />
                </label>
                <div class="col-span-3 md:col-span-2">
                  <span class="text-xs font-medium text-fg-secondary">Total</span>
                  <p class="px-3 py-2 text-sm font-semibold tabular-nums text-fg-primary">
                    {{ totalArticulo(i) }}
                  </p>
                </div>
                <button
                  type="button"
                  class="col-span-2 md:col-span-1 flex h-9 items-center justify-center rounded-md text-fg-muted transition hover:bg-danger-soft hover:text-danger"
                  (click)="quitar(i)"
                  aria-label="Eliminar artículo"
                >
                  <i class="ph-duotone ph-trash"></i>
                </button>
              </div>
            }
          </div>
          <button
            type="button"
            (click)="agregar()"
            class="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border bg-bg-elevated py-2.5 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover hover:text-fg-primary"
          >
            <i class="ph-duotone ph-plus-circle"></i> Añadir artículo
          </button>
        </fieldset>

        @if (errores().length) {
          <div class="rounded-md border border-danger/30 bg-danger-soft p-4">
            <p class="flex items-center gap-2 text-sm font-semibold text-danger">
              <i class="ph-duotone ph-warning-circle"></i> Revisa los siguientes campos:
            </p>
            <ul class="mt-2 ml-6 list-disc space-y-0.5 text-sm text-danger">
              @for (e of errores(); track e) {
                <li>{{ e }}</li>
              }
            </ul>
          </div>
        }

        <footer class="flex flex-col gap-2 md:flex-row md:justify-end">
          <button
            type="button"
            (click)="cancelar()"
            class="rounded-md border border-border bg-bg-surface px-4 py-2 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover"
          >
            Descartar
          </button>
          @if (!idEditar()) {
            <button
              type="button"
              (click)="guardar('BORRADOR')"
              [disabled]="enviando()"
              class="flex items-center justify-center gap-2 rounded-md border border-border bg-bg-elevated px-4 py-2 text-sm font-medium text-fg-secondary transition hover:bg-bg-hover disabled:opacity-60"
            >
              <i class="ph-duotone ph-floppy-disk"></i> Guardar borrador
            </button>
          }
          <button
            type="button"
            (click)="guardar('PENDIENTE')"
            [disabled]="enviando()"
            class="flex items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-fg-onbrand transition hover:bg-brand-hover disabled:opacity-60"
          >
            <i class="ph-duotone ph-paper-plane-tilt"></i>
            @if (idEditar()) { Guardar cambios } @else { Guardar y enviar }
          </button>
        </footer>
      </form>
    </div>
  `,
  styles: [
    `
      .campo {
        margin-top: 6px;
        width: 100%;
        border-radius: var(--radius-md);
        border: 1px solid var(--border);
        background: var(--bg-input);
        padding: 8px 12px;
        font-size: 14px;
        color: var(--fg-primary);
        outline: none;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .campo:focus {
        border-color: var(--border-focus);
        box-shadow: 0 0 0 3px var(--brand-soft);
      }
      legend i {
        margin-right: 4px;
      }
    `,
  ],
})
export class PaginaFormulario implements OnInit {
  private fb = inject(FormBuilder);
  private servicio = inject(FacturasServicio);
  private auth = inject(AuthServicio);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  puedeUsarPerfil(): boolean {
    const u = this.auth.usuario();
    return !!(u?.empresaCalle || u?.empresaCiudad || u?.empresaCP || u?.empresaPais);
  }

  usarMiRemitente() {
    const u = this.auth.usuario();
    if (!u) return;
    this.form.patchValue({
      remitenteCalle: u.empresaCalle ?? '',
      remitenteCiudad: u.empresaCiudad ?? '',
      remitenteCP: u.empresaCP ?? '',
      remitentePais: u.empresaPais ?? '',
    });
  }

  readonly idEditar = signal<string | null>(null);
  readonly enviando = signal(false);
  readonly errores = signal<string[]>([]);

  readonly form = this.fb.nonNullable.group({
    remitenteCalle: [''],
    remitenteCiudad: [''],
    remitenteCP: [''],
    remitentePais: [''],
    clienteNombre: [''],
    clienteEmail: ['', [Validators.email]],
    clienteCalle: [''],
    clienteCiudad: [''],
    clienteCP: [''],
    clientePais: [''],
    fechaEmision: [fechaISO(new Date())],
    plazoPagoDias: [30],
    descripcion: [''],
    articulos: this.fb.nonNullable.array<FormGroup>([this.nuevoArticulo()]),
  });

  get articulos(): FormArray<FormGroup> {
    return this.form.controls.articulos as FormArray<FormGroup>;
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.idEditar.set(id);
      this.servicio.obtener(id).subscribe((f) => {
        this.form.patchValue({
          remitenteCalle: f.remitenteCalle,
          remitenteCiudad: f.remitenteCiudad,
          remitenteCP: f.remitenteCP,
          remitentePais: f.remitentePais,
          clienteNombre: f.clienteNombre,
          clienteEmail: f.clienteEmail,
          clienteCalle: f.clienteCalle,
          clienteCiudad: f.clienteCiudad,
          clienteCP: f.clienteCP,
          clientePais: f.clientePais,
          fechaEmision: fechaISO(f.fechaEmision),
          plazoPagoDias: f.plazoPagoDias,
          descripcion: f.descripcion,
        });
        this.articulos.clear();
        for (const a of f.articulos) {
          this.articulos.push(
            this.nuevoArticulo({
              nombre: a.nombre,
              cantidad: a.cantidad,
              precio: Number(a.precio),
            }),
          );
        }
      });
    }
  }

  private nuevoArticulo(v: { nombre?: string; cantidad?: number; precio?: number } = {}) {
    return this.fb.nonNullable.group({
      nombre: [v.nombre ?? '', [Validators.required]],
      cantidad: [v.cantidad ?? 1, [Validators.required, Validators.min(1)]],
      precio: [v.precio ?? 0, [Validators.required, Validators.min(0)]],
    });
  }

  agregar() {
    this.articulos.push(this.nuevoArticulo());
  }

  quitar(i: number) {
    this.articulos.removeAt(i);
  }

  totalArticulo(i: number): string {
    const g = this.articulos.at(i);
    const c = Number(g.get('cantidad')?.value ?? 0);
    const p = Number(g.get('precio')?.value ?? 0);
    return formatearMoneda(c * p);
  }

  volver() {
    window.history.back();
  }

  cancelar() {
    this.router.navigate(['/facturas']);
  }

  guardar(estado: EstadoFactura) {
    const errores: string[] = [];
    const v = this.form.getRawValue();

    if (estado === 'PENDIENTE') {
      const oblig: Array<[keyof typeof v, string]> = [
        ['remitenteCalle', 'Dirección del remitente'],
        ['remitenteCiudad', 'Ciudad del remitente'],
        ['remitenteCP', 'CP del remitente'],
        ['remitentePais', 'País del remitente'],
        ['clienteNombre', 'Nombre del cliente'],
        ['clienteEmail', 'Email del cliente'],
        ['clienteCalle', 'Dirección del cliente'],
        ['clienteCiudad', 'Ciudad del cliente'],
        ['clienteCP', 'CP del cliente'],
        ['clientePais', 'País del cliente'],
        ['descripcion', 'Descripción'],
      ];
      for (const [k, l] of oblig) {
        if (!String(v[k] ?? '').trim()) errores.push(`Falta: ${l}`);
      }
      if (this.articulos.length < 1) errores.push('Añade al menos 1 artículo');
      if (this.form.controls.clienteEmail.hasError('email')) {
        errores.push('El email del cliente no es válido');
      }
      if (this.articulos.controls.some((c) => c.invalid)) {
        errores.push('Revisa los artículos (nombre, cantidad y precio)');
      }
    }
    if (errores.length) {
      this.errores.set(errores);
      return;
    }
    this.errores.set([]);

    const dto: FacturaInput = {
      estado,
      fechaEmision: new Date(v.fechaEmision).toISOString(),
      plazoPagoDias: Number(v.plazoPagoDias),
      descripcion: v.descripcion,
      remitenteCalle: v.remitenteCalle,
      remitenteCiudad: v.remitenteCiudad,
      remitenteCP: v.remitenteCP,
      remitentePais: v.remitentePais,
      clienteNombre: v.clienteNombre,
      clienteEmail: v.clienteEmail,
      clienteCalle: v.clienteCalle,
      clienteCiudad: v.clienteCiudad,
      clienteCP: v.clienteCP,
      clientePais: v.clientePais,
      articulos: v.articulos.map((a: any) => ({
        nombre: String(a.nombre ?? ''),
        cantidad: Number(a.cantidad),
        precio: Number(a.precio),
      })),
    };

    this.enviando.set(true);
    const id = this.idEditar();
    const obs = id ? this.servicio.actualizar(id, dto) : this.servicio.crear(dto);
    obs.subscribe({
      next: (f) => {
        this.enviando.set(false);
        this.router.navigate(['/facturas', f.id]);
      },
      error: (e) => {
        this.enviando.set(false);
        const msg = e?.error?.message ?? 'Error al guardar';
        this.errores.set(Array.isArray(msg) ? msg : [String(msg)]);
      },
    });
  }
}
