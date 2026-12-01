import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { TipoMantenimiento } from '../models/models';

@Injectable({ providedIn: 'root' })
export class TipoMantenimientoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/tipos-mantenimiento`;

  listar() { return this.http.get<TipoMantenimiento[]>(this.url); }
  crear(t: TipoMantenimiento) { return this.http.post<TipoMantenimiento>(this.url, t); }
  actualizar(id: number, t: TipoMantenimiento) { return this.http.put<TipoMantenimiento>(`${this.url}/${id}`, t); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}