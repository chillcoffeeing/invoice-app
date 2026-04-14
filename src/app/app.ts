import { ChangeDetectionStrategy, Component, ViewChild, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthServicio } from './nucleo/servicios/auth.servicio';
import { TemaServicio } from './nucleo/servicios/tema.servicio';
import { CommandPalette } from './compartido/command-palette/command-palette';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommandPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (auth.autenticado()) {
      <div class="flex min-h-screen flex-col md:flex-row bg-bg-app">
        <aside
          class="no-print sticky top-0 z-20 flex shrink-0 items-center gap-1 border-b border-border bg-bg-sidebar px-3 py-2 md:h-screen md:w-(--sidebar-w) md:flex-col md:gap-2 md:border-b-0 md:border-r md:px-2 md:py-4"
        >
          <a
            routerLink="/panel"
            class="flex h-10 w-10 items-center justify-center rounded-md bg-brand text-fg-onbrand transition hover:bg-brand-hover"
            title="Panel"
          >
            <i class="ph-duotone ph-receipt"></i>
          </a>
          <nav class="flex flex-1 items-center md:my-2 md:flex-col md:items-stretch md:gap-1">
            <a
              routerLink="/panel"
              routerLinkActive="bg-brand-soft text-brand"
              class="flex h-10 w-10 items-center justify-center rounded-md text-fg-muted transition hover:bg-bg-hover hover:text-fg-primary"
              title="Panel"
            >
              <i class="ph-duotone ph-chart-line"></i>
            </a>
            <a
              routerLink="/facturas"
              routerLinkActive="bg-brand-soft text-brand"
              class="flex h-10 w-10 items-center justify-center rounded-md text-fg-muted transition hover:bg-bg-hover hover:text-fg-primary"
              title="Facturas"
            >
              <i class="ph-duotone ph-list-bullets"></i>
            </a>
            <a
              routerLink="/perfil"
              routerLinkActive="bg-brand-soft text-brand"
              class="flex h-10 w-10 items-center justify-center rounded-md text-fg-muted transition hover:bg-bg-hover hover:text-fg-primary"
              title="Perfil"
            >
              <i class="ph-duotone ph-user-circle"></i>
            </a>
          </nav>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-md text-fg-muted transition hover:bg-bg-hover hover:text-fg-primary"
            (click)="palette.abrir()"
            title="Buscador rápido (⌘K)"
          >
            <i class="ph-duotone ph-magnifying-glass"></i>
          </button>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-md text-fg-muted transition hover:bg-bg-hover hover:text-fg-primary"
            (click)="tema.alternar()"
            [title]="tema.tema() === 'claro' ? 'Modo oscuro' : 'Modo claro'"
          >
            @if (tema.tema() === 'claro') {
              <i class="ph-duotone ph-moon"></i>
            } @else {
              <i class="ph-duotone ph-sun"></i>
            }
          </button>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-md text-fg-muted transition hover:bg-bg-hover hover:text-fg-primary"
            (click)="auth.salir()"
            title="Cerrar sesión"
          >
            <i class="ph-duotone ph-sign-out"></i>
          </button>
          <div
            class="flex h-9 w-9 items-center justify-center rounded-full bg-bg-elevated text-xs font-semibold text-fg-secondary"
            [title]="auth.usuario()?.nombre ?? ''"
          >
            {{ iniciales() }}
          </div>
        </aside>
        <main class="flex-1 px-5 py-8 md:px-10 md:py-12 lg:px-14">
          <router-outlet />
        </main>
      </div>
      <app-command-palette #palette />
    } @else {
      <div class="min-h-screen bg-bg-app">
        <router-outlet />
      </div>
    }
  `,
})
export class App {
  auth = inject(AuthServicio);
  tema = inject(TemaServicio);

  @ViewChild('palette') palette!: CommandPalette;

  iniciales = computed(() => {
    const n = this.auth.usuario()?.nombre ?? '';
    return n
      .split(' ')
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase();
  });
}
