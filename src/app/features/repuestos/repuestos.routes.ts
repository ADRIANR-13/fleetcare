import { Routes } from '@angular/router';

export const REPUESTOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./repuestos').then((m) => m.Repuestos),
  },
];