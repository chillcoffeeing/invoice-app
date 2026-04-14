import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthServicio } from '../../../nucleo/servicios/auth.servicio';

@Component({
  selector: 'app-pagina-recuperar',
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
          <h1 class="text-xl font-semibold text-fg-primary">Recuperar contraseña</h1>
          <p class="mt-1 text-sm text-fg-muted">
            Te enviaremos un enlace a tu email para elegir una nueva.
          </p>
          @if (enviado()) {
            <div class="mt-5 flex items-start gap-3 rounded-md border border-border bg-bg-elevated p-4 text-sm text-fg-secondary">
              <i class="ph-duotone ph-envelope-simple text-brand"></i>
              <div>
                <p class="font-medium text-fg-primary">Revisa tu bandeja</p>
                <p class="mt-1">{{ mensaje() }}</p>
              </div>
            </div>
          } @else {
            <form class="mt-5 space-y-4" [formGroup]="form" (ngSubmit)="enviar()">
              <label class="block">
                <span class="text-sm font-medium text-fg-secondary">Email</span>
                <input
                  type="email"
                  formControlName="email"
                  class="mt-1.5 w-full rounded-md border border-border bg-bg-input px-3 py-2 text-sm text-fg-primary outline-none transition focus:border-border-focus"
                  placeholder="tu@email.com"
                />
              </label>
              @if (error()) {
                <p class="flex items-center gap-2 text-sm text-danger">
                  <i class="ph-duotone ph-warning-circle"></i>{{ error() }}
                </p>
              }
              <button
                type="submit"
                [disabled]="enviando() || form.invalid"
                class="flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-fg-onbrand transition hover:bg-brand-hover disabled:opacity-60"
              >
                <i class="ph-duotone ph-paper-plane-tilt"></i>
                {{ enviando() ? 'Enviando…' : 'Enviar enlace' }}
              </button>
            </form>
          }
        </div>
        <p class="mt-5 text-center text-sm text-fg-muted">
          <a routerLink="/acceso" class="font-medium text-brand transition hover:text-brand-hover">← Volver a acceso</a>
        </p>
      </div>
    </div>
  `,
})
export class PaginaRecuperar {
  private fb = inject(FormBuilder);
  private auth = inject(AuthServicio);

  readonly enviando = signal(false);
  readonly enviado = signal(false);
  readonly mensaje = signal('');
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  enviar() {
    if (this.form.invalid) return;
    this.enviando.set(true);
    this.error.set(null);
    this.auth.solicitarRecuperacion(this.form.getRawValue().email).subscribe({
      next: (r) => {
        this.enviando.set(false);
        this.enviado.set(true);
        this.mensaje.set(r.mensaje);
      },
      error: (e) => {
        this.enviando.set(false);
        this.error.set(e?.error?.message ?? 'No se pudo procesar la solicitud');
      },
    });
  }
}
