import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthServicio } from '../../../nucleo/servicios/auth.servicio';

@Component({
  selector: 'app-pagina-registro',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen items-center justify-center px-4 py-12">
      <div class="w-full max-w-sm">
        <div class="mb-8 flex items-center justify-center gap-2">
          <span class="flex h-9 w-9 items-center justify-center rounded-md bg-brand text-fg-onbrand">
            <i class="ph-duotone ph-receipt"></i>
          </span>
          <span class="text-lg font-semibold text-fg-primary">Facturas</span>
        </div>
        <div class="rounded-xl border border-border bg-bg-surface p-6 shadow-sm">
          <h1 class="text-xl font-semibold text-fg-primary">Crear cuenta</h1>
          <p class="mt-1 text-sm text-fg-muted">Empieza a gestionar tus facturas.</p>
          <form class="mt-5 space-y-4" [formGroup]="form" (ngSubmit)="enviar()">
            <label class="block">
              <span class="text-sm font-medium text-fg-secondary">Nombre</span>
              <input
                formControlName="nombre"
                class="mt-1.5 w-full rounded-md border border-border bg-bg-input px-3 py-2 text-sm text-fg-primary outline-none transition focus:border-border-focus"
                placeholder="Tu nombre"
              />
            </label>
            <label class="block">
              <span class="text-sm font-medium text-fg-secondary">Email</span>
              <input
                type="email"
                formControlName="email"
                class="mt-1.5 w-full rounded-md border border-border bg-bg-input px-3 py-2 text-sm text-fg-primary outline-none transition focus:border-border-focus"
                placeholder="tu@email.com"
              />
            </label>
            <label class="block">
              <span class="text-sm font-medium text-fg-secondary">
                Contraseña <span class="text-fg-subtle">(mín. 6)</span>
              </span>
              <input
                type="password"
                formControlName="password"
                class="mt-1.5 w-full rounded-md border border-border bg-bg-input px-3 py-2 text-sm text-fg-primary outline-none transition focus:border-border-focus"
                placeholder="••••••"
              />
            </label>
            @if (error()) {
              <p class="flex items-center gap-2 text-sm text-danger">
                <i class="ph-duotone ph-warning-circle"></i>{{ error() }}
              </p>
            }
            <button
              type="submit"
              [disabled]="enviando()"
              class="flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-fg-onbrand transition hover:bg-brand-hover disabled:opacity-60"
            >
              <i class="ph-duotone ph-user-plus"></i>
              {{ enviando() ? 'Creando…' : 'Crear cuenta' }}
            </button>
          </form>
        </div>
        <p class="mt-5 text-center text-sm text-fg-muted">
          ¿Ya tienes cuenta?
          <a routerLink="/acceso" class="font-medium text-brand transition hover:text-brand-hover">Acceder</a>
        </p>
      </div>
    </div>
  `,
})
export class PaginaRegistro {
  private fb = inject(FormBuilder);
  private auth = inject(AuthServicio);
  private router = inject(Router);

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  enviar() {
    if (this.form.invalid) return;
    this.enviando.set(true);
    this.error.set(null);
    this.auth.registrar(this.form.getRawValue()).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigateByUrl('/facturas');
      },
      error: (e) => {
        this.enviando.set(false);
        const msg = e?.error?.message;
        this.error.set(
          Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Error al crear cuenta'),
        );
      },
    });
  }
}
