import { Routes } from '@angular/router';

export const FALLAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./fallas').then((m) => m.Fallas),
  },
];