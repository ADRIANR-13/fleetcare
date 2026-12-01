import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { Mantenimiento, MantenimientoRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class MantenimientoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/mantenimientos`;

  listar() { return this.http.get<Mantenimiento[]>(this.url); }
  porVehiculo(id: number) { return this.http.get<Mantenimiento[]>(`${this.url}/vehiculo/${id}`); }
  crear(m: MantenimientoRequest) { return this.http.post<Mantenimiento>(this.url, m); }
  actualizar(id: number, m: MantenimientoRequest) { return this.http.put<Mantenimiento>(`${this.url}/${id}`, m); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}