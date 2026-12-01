import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { Login } from './features/auth/login/login';
import { Layout } from './layout/layout';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        canActivate: [roleGuard('ADMIN', 'JEFE_MANTENIMIENTO')],
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
      },
      {
        path: 'vehiculos',
        loadChildren: () =>
          import('./features/vehiculos/vehiculos.routes').then((m) => m.VEHICULOS_ROUTES),
      },
      {
        path: 'tipos-mantenimiento',
        loadChildren: () =>
          import('./features/tipos/tipos.routes').then((m) => m.TIPOS_ROUTES),
      },
      {
        path: 'mantenimientos',
        loadChildren: () =>
          import('./features/mantenimientos/mantenimientos.routes').then(
            (m) => m.MANTENIMIENTOS_ROUTES,
          ),
      },
      {
        path: 'kilometraje',
        loadChildren: () =>
          import('./features/kilometraje/kilometraje.routes').then((m) => m.KILOMETRAJE_ROUTES),
      },
      {
        path: 'repuestos',
        loadChildren: () =>
          import('./features/repuestos/repuestos.routes').then((m) => m.REPUESTOS_ROUTES),
      },
      {
        path: 'fallas',
        loadChildren: () =>
          import('./features/fallas/fallas.routes').then((m) => m.FALLAS_ROUTES),
      },
      {
        path: 'reportes',
        canActivate: [roleGuard('ADMIN', 'JEFE_MANTENIMIENTO')],
        loadChildren: () =>
          import('./features/reportes/reportes.routes').then((m) => m.REPORTES_ROUTES),
      },
      {
        path: 'usuarios',
        canActivate: [roleGuard('ADMIN')],
        loadChildren: () =>
          import('./features/usuarios/usuarios.routes').then((m) => m.USUARIOS_ROUTES),
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: '' },
];