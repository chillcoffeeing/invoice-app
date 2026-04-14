import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthServicio } from '../servicios/auth.servicio';

export const autenticadoGuardia: CanActivateFn = () => {
  const auth = inject(AuthServicio);
  const router = inject(Router);
  if (auth.autenticado()) return true;
  router.navigateByUrl('/acceso');
  return false;
};

export const invitadoGuardia: CanActivateFn = () => {
  const auth = inject(AuthServicio);
  const router = inject(Router);
  if (!auth.autenticado()) return true;
  router.navigateByUrl('/facturas');
  return false;
};
