import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../config';
import { Prediccion } from '../models/models';

@Injectable({ providedIn: 'root' })
export class PrediccionService {
  private http = inject(HttpClient);

  calcular() { return this.http.get<Prediccion>(`${API_URL}/reportes/prediccion`); }
}