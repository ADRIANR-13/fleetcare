import { Routes } from '@angular/router';

export const VEHICULOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./vehiculo-list').then((m) => m.VehiculoList),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./vehiculo-form').then((m) => m.VehiculoForm),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./vehiculo-form').then((m) => m.VehiculoForm),
  },
  {
    path: ':id',
    loadComponent: () => import('./vehiculo-detail').then((m) => m.VehiculoDetail),
  },
];