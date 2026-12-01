import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { Falla, FallaRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class FallaService {
  private http = inject(HttpClient);
  private url = `${API_URL}/fallas`;

  listar() { return this.http.get<Falla[]>(this.url); }
  porVehiculo(id: number) { return this.http.get<Falla[]>(`${this.url}/vehiculo/${id}`); }
  crear(f: FallaRequest) { return this.http.post<Falla>(this.url, f); }
  actualizar(id: number, f: FallaRequest) { return this.http.put<Falla>(`${this.url}/${id}`, f); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}