import { Routes } from '@angular/router';

export const MANTENIMIENTOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./mantenimientos').then((m) => m.Mantenimientos),
  },
];