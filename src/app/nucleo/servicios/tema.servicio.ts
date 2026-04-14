import { Injectable, effect, signal } from '@angular/core';

export type Tema = 'claro' | 'oscuro';
const CLAVE = 'invoice-tema';

@Injectable({ providedIn: 'root' })
export class TemaServicio {
  readonly tema = signal<Tema>(this.inicial());

  constructor() {
    effect(() => {
      const t = this.tema();
      document.documentElement.dataset['tema'] = t;
      try {
        localStorage.setItem(CLAVE, t);
      } catch {}
    });
  }

  alternar() {
    this.tema.update((t) => (t === 'claro' ? 'oscuro' : 'claro'));
  }

  private inicial(): Tema {
    try {
      const guardado = localStorage.getItem(CLAVE) as Tema | null;
      if (guardado === 'claro' || guardado === 'oscuro') return guardado;
    } catch {}
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'oscuro';
    }
    return 'claro';
  }
}
