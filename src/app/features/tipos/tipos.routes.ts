import { Routes } from '@angular/router';

export const TIPOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./tipos').then((m) => m.Tipos),
  },
];