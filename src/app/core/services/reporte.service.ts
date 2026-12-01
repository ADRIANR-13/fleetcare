import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { CostoPorVehiculo, FallasPorVehiculo } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private http = inject(HttpClient);

  costos() { return this.http.get<CostoPorVehiculo[]>(`${API_URL}/reportes/costos`); }
  fallas() { return this.http.get<FallasPorVehiculo[]>(`${API_URL}/reportes/fallas`); }
}