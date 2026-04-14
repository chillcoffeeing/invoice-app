import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthServicio } from '../../../nucleo/servicios/auth.servicio';

@Component({
  selector: 'app-pagina-restablecer',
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
          <h1 class="text-xl font-semibold text-fg-primary">Nueva contraseña</h1>
          <p class="mt-1 text-sm text-fg-muted">
            Elige una nueva contraseña para tu cuenta.
          </p>
          @if (enlaceInvalido()) {
            <div class="mt-5 flex items-start gap-3 rounded-md border border-danger/40 bg-danger-soft p-4 text-sm text-danger">
              <i class="ph-duotone ph-warning-circle"></i>
              <div>
                <p class="font-medium">Enlace inválido</p>
                <p class="mt-1">El enlace es incorrecto o ha caducado.</p>
              </div>
            </div>
          } @else if (completado()) {
            <div class="mt-5 flex items-start gap-3 rounded-md border border-border bg-success-soft p-4 text-sm text-success">
              <i class="ph-duotone ph-check-circle"></i>
              <div>
                <p class="font-medium">Listo</p>
                <p class="mt-1 text-fg-secondary">{{ mensaje() }}</p>
              </div>
            </div>
          } @else {
            <form class="mt-5 space-y-4" [formGroup]="form" (ngSubmit)="enviar()">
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
                [disabled]="enviando() || form.invalid"
                class="flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-fg-onbrand transition hover:bg-brand-hover disabled:opacity-60"
              >
                <i class="ph-duotone ph-check"></i>
                {{ enviando() ? 'Guardando…' : 'Guardar contraseña' }}
              </button>
            </form>
          }
        </div>
        <p class="mt-5 text-center text-sm text-fg-muted">
          <a routerLink="/acceso" class="font-medium text-brand transition hover:text-brand-hover">
            Ir a acceso
          </a>
        </p>
      </div>
    </div>
  `,
})
export class PaginaRestablecer implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthServicio);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly enviando = signal(false);
  readonly completado = signal(false);
  readonly enlaceInvalido = signal(false);
  readonly mensaje = signal('');
  readonly error = signal<string | null>(null);

  private token = '';
  private uid = '';

  readonly form = this.fb.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    this.uid = this.route.snapshot.queryParamMap.get('uid') ?? '';
    if (!this.token || !this.uid) this.enlaceInvalido.set(true);
  }

  enviar() {
    if (this.form.invalid) return;
    this.enviando.set(true);
    this.error.set(null);
    this.auth
      .restablecer(this.token, this.uid, this.form.getRawValue().password)
      .subscribe({
        next: (r) => {
          this.enviando.set(false);
          this.completado.set(true);
          this.mensaje.set(r.mensaje);
          setTimeout(() => this.router.navigateByUrl('/acceso'), 2000);
        },
        error: (e) => {
          this.enviando.set(false);
          this.error.set(e?.error?.message ?? 'No se pudo restablecer');
        },
      });
  }
}
