import { Routes } from '@angular/router';
import {
  autenticadoGuardia,
  invitadoGuardia,
} from './nucleo/guardias/autenticado.guardia';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'panel' },
  {
    path: 'acceso',
    canActivate: [invitadoGuardia],
    loadComponent: () =>
      import('./funcionalidades/auth/pagina-acceso/pagina-acceso').then(
        (m) => m.PaginaAcceso,
      ),
  },
  {
    path: 'registro',
    canActivate: [invitadoGuardia],
    loadComponent: () =>
      import('./funcionalidades/auth/pagina-registro/pagina-registro').then(
        (m) => m.PaginaRegistro,
      ),
  },
  {
    path: 'recuperar',
    canActivate: [invitadoGuardia],
    loadComponent: () =>
      import('./funcionalidades/auth/pagina-recuperar/pagina-recuperar').then(
        (m) => m.PaginaRecuperar,
      ),
  },
  {
    path: 'restablecer',
    canActivate: [invitadoGuardia],
    loadComponent: () =>
      import(
        './funcionalidades/auth/pagina-restablecer/pagina-restablecer'
      ).then((m) => m.PaginaRestablecer),
  },
  {
    path: 'panel',
    canActivate: [autenticadoGuardia],
    loadComponent: () =>
      import('./funcionalidades/panel/pagina-panel/pagina-panel').then(
        (m) => m.PaginaPanel,
      ),
  },
  {
    path: 'perfil',
    canActivate: [autenticadoGuardia],
    loadComponent: () =>
      import('./funcionalidades/perfil/pagina-perfil/pagina-perfil').then(
        (m) => m.PaginaPerfil,
      ),
  },
  {
    path: 'facturas',
    canActivate: [autenticadoGuardia],
    loadComponent: () =>
      import('./funcionalidades/facturas/pagina-lista/pagina-lista').then(
        (m) => m.PaginaLista,
      ),
  },
  {
    path: 'facturas/nueva',
    canActivate: [autenticadoGuardia],
    loadComponent: () =>
      import(
        './funcionalidades/facturas/pagina-formulario/pagina-formulario'
      ).then((m) => m.PaginaFormulario),
  },
  {
    path: 'facturas/:id',
    canActivate: [autenticadoGuardia],
    loadComponent: () =>
      import('./funcionalidades/facturas/pagina-detalle/pagina-detalle').then(
        (m) => m.PaginaDetalle,
      ),
  },
  {
    path: 'facturas/:id/editar',
    canActivate: [autenticadoGuardia],
    loadComponent: () =>
      import(
        './funcionalidades/facturas/pagina-formulario/pagina-formulario'
      ).then((m) => m.PaginaFormulario),
  },
  { path: '**', redirectTo: 'panel' },
];
