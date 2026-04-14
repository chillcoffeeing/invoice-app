import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  ActualizarPerfilInput,
  RespuestaAuth,
  Usuario,
} from '../modelos/usuario.modelo';

const CLAVE_TOKEN = 'invoice-token';
const CLAVE_USUARIO = 'invoice-usuario';

@Injectable({ providedIn: 'root' })
export class AuthServicio {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly token = signal<string | null>(this.leer(CLAVE_TOKEN));
  readonly usuario = signal<Usuario | null>(this.leerJson(CLAVE_USUARIO));
  readonly autenticado = computed(() => !!this.token());

  registrar(datos: { email: string; nombre: string; password: string }) {
    return this.http
      .post<RespuestaAuth>(`${environment.apiUrl}/auth/registro`, datos)
      .pipe(tap((r) => this.guardarSesion(r)));
  }

  acceder(datos: { email: string; password: string }) {
    return this.http
      .post<RespuestaAuth>(`${environment.apiUrl}/auth/login`, datos)
      .pipe(tap((r) => this.guardarSesion(r)));
  }

  solicitarRecuperacion(email: string) {
    return this.http.post<{ mensaje: string }>(
      `${environment.apiUrl}/auth/recuperar`,
      { email },
    );
  }

  restablecer(token: string, uid: string, password: string) {
    const params = new URLSearchParams({ uid });
    return this.http.post<{ mensaje: string }>(
      `${environment.apiUrl}/auth/restablecer?${params.toString()}`,
      { token, password },
    );
  }

  recargarPerfil() {
    return this.http.get<Usuario>(`${environment.apiUrl}/auth/yo`).pipe(
      tap((u) => {
        this.usuario.set(u);
        try {
          localStorage.setItem(CLAVE_USUARIO, JSON.stringify(u));
        } catch {}
      }),
    );
  }

  actualizarPerfil(dto: ActualizarPerfilInput) {
    return this.http
      .patch<Usuario>(`${environment.apiUrl}/auth/perfil`, dto)
      .pipe(
        tap((u) => {
          this.usuario.set(u);
          try {
            localStorage.setItem(CLAVE_USUARIO, JSON.stringify(u));
          } catch {}
        }),
      );
  }

  salir() {
    this.token.set(null);
    this.usuario.set(null);
    try {
      localStorage.removeItem(CLAVE_TOKEN);
      localStorage.removeItem(CLAVE_USUARIO);
    } catch {}
    this.router.navigateByUrl('/acceso');
  }

  private guardarSesion(r: RespuestaAuth) {
    this.token.set(r.accessToken);
    this.usuario.set(r.usuario);
    try {
      localStorage.setItem(CLAVE_TOKEN, r.accessToken);
      localStorage.setItem(CLAVE_USUARIO, JSON.stringify(r.usuario));
    } catch {}
  }

  private leer(k: string): string | null {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  }

  private leerJson<T>(k: string): T | null {
    try {
      const raw = localStorage.getItem(k);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
}
