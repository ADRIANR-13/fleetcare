import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { Repuesto } from '../models/models';

@Injectable({ providedIn: 'root' })
export class RepuestoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/repuestos`;

  listar() { return this.http.get<Repuesto[]>(this.url); }
  crear(r: Repuesto) { return this.http.post<Repuesto>(this.url, r); }
  actualizar(id: number, r: Repuesto) { return this.http.put<Repuesto>(`${this.url}/${id}`, r); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}