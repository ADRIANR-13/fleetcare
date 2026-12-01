import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { Vehiculo } from '../models/models';

@Injectable({ providedIn: 'root' })
export class VehiculoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/vehiculos`;

  listar() { return this.http.get<Vehiculo[]>(this.url); }
  obtener(id: number) { return this.http.get<Vehiculo>(`${this.url}/${id}`); }
  crear(v: Vehiculo) { return this.http.post<Vehiculo>(this.url, v); }
  actualizar(id: number, v: Vehiculo) { return this.http.put<Vehiculo>(`${this.url}/${id}`, v); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}