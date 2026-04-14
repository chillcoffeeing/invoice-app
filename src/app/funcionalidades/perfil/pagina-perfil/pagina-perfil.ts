import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { AuthServicio } from '../../../nucleo/servicios/auth.servicio';

@Component({
  selector: 'app-pagina-perfil',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-2xl">
      <header>
        <h1 class="text-3xl font-semibold tracking-tight text-fg-primary md:text-display">
          Mi perfil
        </h1>
        <p class="mt-2 text-base text-fg-muted">
          Configura tus datos. Se usarán como remitente por defecto al crear facturas.
        </p>
      </header>

      <form
        [formGroup]="form"
        (ngSubmit)="guardar()"
        class="mt-6 space-y-5"
      >
        <fieldset class="rounded-xl border border-border bg-bg-surface p-5">
          <legend class="px-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <i class="ph-duotone ph-user"></i> Cuenta
          </legend>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label class="block md:col-span-2">
              <span class="text-xs font-medium text-fg-secondary">Nombre</span>
              <input formControlName="nombre" class="campo" />
            </label>
          </div>
        </fieldset>

        <fieldset class="rounded-xl border border-border bg-bg-surface p-5">
          <legend class="px-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <i class="ph-duotone ph-buildings"></i> Empresa / Remitente
          </legend>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label class="block md:col-span-2">
              <span class="text-xs font-medium text-fg-secondary">Nombre comercial</span>
              <input formControlName="empresaNombre" class="campo" />
            </label>
            <label class="block md:col-span-1">
              <span class="text-xs font-medium text-fg-secondary">Logo (URL)</span>
              <input formControlName="empresaLogoUrl" class="campo" placeholder="https://…" />
            </label>
            <label class="block md:col-span-3">
              <span class="text-xs font-medium text-fg-secondary">Dirección</span>
              <input formControlName="empresaCalle" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">Ciudad</span>
              <input formControlName="empresaCiudad" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">Código postal</span>
              <input formControlName="empresaCP" class="campo" />
            </label>
            <label class="block">
              <span class="text-xs font-medium text-fg-secondary">País</span>
              <input formControlName="empresaPais" class="campo" />
            </label>
          </div>
        </fieldset>

        @if (vistaPrevia()) {
          <div class="rounded-xl border border-border bg-bg-elevated p-5">
            <p class="text-xs font-semibold uppercase tracking-wide text-fg-muted">
              Vista previa del remitente
            </p>
            <div class="mt-3 flex items-center gap-3">
              @if (form.value.empresaLogoUrl) {
                <img
                  [src]="form.value.empresaLogoUrl"
                  alt="Logo"
                  class="h-10 w-10 rounded-md border border-border bg-bg-surface object-contain"
                  onerror="this.style.display='none'"
                />
              }
              <div>
                <p class="text-sm font-semibold text-fg-primary">
                  {{ form.value.empresaNombre || form.value.nombre }}
                </p>
                <p class="text-xs text-fg-muted">
                  {{ form.value.empresaCalle }}
                  @if (form.value.empresaCiudad) {
                    · {{ form.value.empresaCiudad }}
                  }
                  @if (form.value.empresaCP) {
                    · {{ form.value.empresaCP }}
                  }
                  @if (form.value.empresaPais) {
                    · {{ form.value.empresaPais }}
                  }
                </p>
              </div>
            </div>
          </div>
        }

        @if (mensaje()) {
          <p
            class="flex items-center gap-2 text-sm"
            [class.text-success]="mensaje()?.tipo === 'ok'"
            [class.text-danger]="mensaje()?.tipo === 'error'"
          >
            <i
              class="ph-duotone"
              [class.ph-check-circle]="mensaje()?.tipo === 'ok'"
              [class.ph-warning-circle]="mensaje()?.tipo === 'error'"
            ></i>
            {{ mensaje()?.texto }}
          </p>
        }

        <div class="flex justify-end">
          <button
            type="submit"
            [disabled]="enviando() || form.invalid"
            class="flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-fg-onbrand transition hover:bg-brand-hover disabled:opacity-60"
          >
            <i class="ph-duotone ph-floppy-disk"></i>
            {{ enviando() ? 'Guardando…' : 'Guardar cambios' }}
          </button>
        </div>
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
    `,
  ],
})
export class PaginaPerfil implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthServicio);

  readonly enviando = signal(false);
  readonly mensaje = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre: [''],
    empresaNombre: [''],
    empresaLogoUrl: [''],
    empresaCalle: [''],
    empresaCiudad: [''],
    empresaCP: [''],
    empresaPais: [''],
  });

  ngOnInit() {
    this.auth.recargarPerfil().subscribe((u) => {
      this.form.patchValue({
        nombre: u.nombre ?? '',
        empresaNombre: u.empresaNombre ?? '',
        empresaLogoUrl: u.empresaLogoUrl ?? '',
        empresaCalle: u.empresaCalle ?? '',
        empresaCiudad: u.empresaCiudad ?? '',
        empresaCP: u.empresaCP ?? '',
        empresaPais: u.empresaPais ?? '',
      });
    });
  }

  vistaPrevia() {
    const v = this.form.value;
    return !!(v.empresaNombre || v.empresaCalle || v.empresaLogoUrl);
  }

  guardar() {
    this.enviando.set(true);
    this.mensaje.set(null);
    const v = this.form.getRawValue();
    this.auth
      .actualizarPerfil({
        nombre: v.nombre || undefined,
        empresaNombre: v.empresaNombre || null,
        empresaLogoUrl: v.empresaLogoUrl || null,
        empresaCalle: v.empresaCalle || null,
        empresaCiudad: v.empresaCiudad || null,
        empresaCP: v.empresaCP || null,
        empresaPais: v.empresaPais || null,
      })
      .subscribe({
        next: () => {
          this.enviando.set(false);
          this.mensaje.set({ tipo: 'ok', texto: 'Perfil actualizado.' });
        },
        error: (e) => {
          this.enviando.set(false);
          const msg = e?.error?.message ?? 'No se pudo guardar el perfil';
          this.mensaje.set({
            tipo: 'error',
            texto: Array.isArray(msg) ? msg.join(', ') : String(msg),
          });
        },
      });
  }
}
