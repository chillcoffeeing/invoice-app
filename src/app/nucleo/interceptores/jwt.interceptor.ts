import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthServicio } from '../servicios/auth.servicio';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthServicio);
  const token = auth.token();
  const nuevo = token
    ? req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      })
    : req;
  return next(nuevo).pipe(
    catchError((err) => {
      if (err?.status === 401) auth.salir();
      return throwError(() => err);
    }),
  );
};
