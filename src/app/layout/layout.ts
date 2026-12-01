import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Rol } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';

interface ItemMenu {
  etiqueta: string;
  ayuda: string;
  ruta: string;
  icono: string;
  roles: Rol[];
}

interface GrupoMenu {
  titulo: string;
  items: ItemMenu[];
}

const TODOS: Rol[] = ['ADMIN', 'JEFE_MANTENIMIENTO', 'TECNICO'];
const GESTION: Rol[] = ['ADMIN', 'JEFE_MANTENIMIENTO'];

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  auth = inject(AuthService);
  menuAbierto = signal(false);

  private grupos: GrupoMenu[] = [
    {
      titulo: 'Análisis',
      items: [
        { etiqueta: 'Dashboard', ayuda: 'Estado de la flota y alertas', ruta: '/dashboard', icono: '📊', roles: GESTION },
        { etiqueta: 'Reportes', ayuda: 'Costos y fallas por vehículo', ruta: '/reportes', icono: '📈', roles: GESTION },
      ],
    },
    {
      titulo: 'Operación diaria',
      items: [
        { etiqueta: 'Vehículos', ayuda: 'Flota y su historial', ruta: '/vehiculos', icono: '🚚', roles: TODOS },
        { etiqueta: 'Kilometraje', ayuda: 'Recorrido actual de cada unidad', ruta: '/kilometraje', icono: '🧭', roles: TODOS },
        { etiqueta: 'Mantenimientos', ayuda: 'Programar y registrar servicios', ruta: '/mantenimientos', icono: '🔧', roles: TODOS },
        { etiqueta: 'Fallas', ayuda: 'Averías y componentes críticos', ruta: '/fallas', icono: '⚠️', roles: TODOS },
      ],
    },
    {
      titulo: 'Configuración',
      items: [
        { etiqueta: 'Tipos de mantenimiento', ayuda: 'Intervalos en km y días', ruta: '/tipos-mantenimiento', icono: '🛠️', roles: TODOS },
        { etiqueta: 'Repuestos', ayuda: 'Inventario y precios', ruta: '/repuestos', icono: '⚙️', roles: TODOS },
        { etiqueta: 'Usuarios', ayuda: 'Accesos y roles', ruta: '/usuarios', icono: '👥', roles: ['ADMIN'] },
      ],
    },
  ];

  menu = computed(() => {
    const rol = this.auth.rol();
    if (rol === null) return [];
    return this.grupos
      .map((g) => ({ titulo: g.titulo, items: g.items.filter((i) => i.roles.includes(rol)) }))
      .filter((g) => g.items.length > 0);
  });

  alternarMenu(): void {
    this.menuAbierto.update((v) => !v);
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }
}