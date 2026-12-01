import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { KilometrajeRequest, RegistroKilometraje } from '../models/models';

@Injectable({ providedIn: 'root' })
export class KilometrajeService {
  private http = inject(HttpClient);
  private url = `${API_URL}/kilometraje`;

  porVehiculo(id: number) { return this.http.get<RegistroKilometraje[]>(`${this.url}/vehiculo/${id}`); }
  registrar(r: KilometrajeRequest) { return this.http.post<RegistroKilometraje>(this.url, r); }
}