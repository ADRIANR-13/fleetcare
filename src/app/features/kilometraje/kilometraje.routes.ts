import { Routes } from '@angular/router';

export const KILOMETRAJE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./kilometraje').then((m) => m.Kilometraje),
  },
];