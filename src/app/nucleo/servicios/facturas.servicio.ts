import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  EstadoFactura,
  Factura,
  FacturaInput,
} from '../modelos/factura.modelo';

@Injectable({ providedIn: 'root' })
export class FacturasServicio {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/facturas`;

  readonly facturas = signal<Factura[]>([]);
  readonly cargando = signal(false);
  readonly filtros = signal<Set<EstadoFactura>>(new Set());

  readonly facturasFiltradas = computed(() => {
    const f = this.filtros();
    const lista = this.facturas();
    return f.size === 0 ? lista : lista.filter((x) => f.has(x.estado));
  });

  alternarFiltro(estado: EstadoFactura) {
    this.filtros.update((s) => {
      const copia = new Set(s);
      if (copia.has(estado)) copia.delete(estado);
      else copia.add(estado);
      return copia;
    });
  }

  cargar() {
    this.cargando.set(true);
    return this.http.get<Factura[]>(this.base).pipe(
      tap({
        next: (lista) => {
          this.facturas.set(lista);
          this.cargando.set(false);
        },
        error: () => this.cargando.set(false),
      }),
    );
  }

  obtener(id: string) {
    return this.http.get<Factura>(`${this.base}/${id}`);
  }

  crear(dto: FacturaInput) {
    return this.http
      .post<Factura>(this.base, dto)
      .pipe(tap((f) => this.facturas.update((xs) => [f, ...xs])));
  }

  actualizar(id: string, dto: Partial<FacturaInput>) {
    return this.http.patch<Factura>(`${this.base}/${id}`, dto).pipe(
      tap((f) =>
        this.facturas.update((xs) => xs.map((x) => (x.id === id ? f : x))),
      ),
    );
  }

  enviar(id: string, para?: string) {
    return this.http
      .post<Factura>(`${this.base}/${id}/enviar`, para ? { para } : {})
      .pipe(
        tap((f) =>
          this.facturas.update((xs) => xs.map((x) => (x.id === id ? f : x))),
        ),
      );
  }

  marcarPagada(id: string) {
    return this.http.patch<Factura>(`${this.base}/${id}/pagar`, {}).pipe(
      tap((f) =>
        this.facturas.update((xs) => xs.map((x) => (x.id === id ? f : x))),
      ),
    );
  }

  eliminar(id: string) {
    return this.http
      .delete<{ ok: boolean }>(`${this.base}/${id}`)
      .pipe(
        tap(() =>
          this.facturas.update((xs) => xs.filter((x) => x.id !== id)),
        ),
      );
  }
}
