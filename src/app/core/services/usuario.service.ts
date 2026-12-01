import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { Usuario, UsuarioRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);
  private url = `${API_URL}/usuarios`;

  listar() { return this.http.get<Usuario[]>(this.url); }
  crear(u: UsuarioRequest) { return this.http.post<Usuario>(this.url, u); }
  actualizar(id: number, u: UsuarioRequest) { return this.http.put<Usuario>(`${this.url}/${id}`, u); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}