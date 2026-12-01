import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { mensajeError } from '../../core/error-utils';
import { Dashboard, Prediccion } from '../../core/models/models';
import { DashboardService } from '../../core/services/dashboard.service';
import { PrediccionService } from '../../core/services/prediccion.service';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, DecimalPipe],
  template: `
    <div class="page-header"><h2>Dashboard</h2></div>

    @if (error()) {
      <div class="alert-error">{{ error() }}</div>
    }

    @if (data(); as d) {
      <div class="grid-cards">
        <div class="card stat"><span>Total vehículos</span><strong>{{ d.totalVehiculos }}</strong></div>
        <div class="card stat"><span>Operativos</span><strong>{{ d.vehiculosOperativos }}</strong></div>
        <div class="card stat"><span>En mantenimiento</span><strong>{{ d.vehiculosEnMantenimiento }}</strong></div>
        <div class="card stat"><span>Servicios vencidos</span><strong>{{ vencidos() }}</strong></div>
        <div class="card stat"><span>Servicios próximos</span><strong>{{ proximos() }}</strong></div>
        <div class="card stat"><span>Fallas abiertas</span><strong>{{ d.fallasAbiertas }}</strong></div>
        <div class="card stat"><span>Costo total</span><strong>S/ {{ d.costoTotal | number: '1.2-2' }}</strong></div>
      </div>
    }

    @if (pred(); as p) {
      <div class="card">
        <h3>🚨 Riesgo de avería por vehículo</h3>
        <p class="muted">
          Puntaje = vencidos × 3 + próximos × 1 + fallas abiertas × 2 + fallas de gravedad alta × 2 extra.
          Alto: 8 o más · Medio: 3 a 7 · Bajo: menos de 3.
        </p>
        @if (p.riesgos.length === 0) {
          <p class="muted">No hay vehículos para evaluar.</p>
        } @else {
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>Vehículo</th><th>Riesgo</th><th>Puntaje</th>
                  <th>Servicios vencidos</th><th>Servicios próximos</th>
                  <th>Fallas abiertas</th><th>Fallas altas</th>
                </tr>
              </thead>
              <tbody>
                @for (r of p.riesgos; track r.vehiculoId) {
                  <tr>
                    <td><strong>{{ r.placa }}</strong></td>
                    <td><span class="badge" [attr.data-v]="r.nivel">{{ r.nivel }}</span></td>
                    <td>{{ r.puntaje }}</td>
                    <td>{{ r.vencidos }}</td>
                    <td>{{ r.proximos }}</td>
                    <td>{{ r.fallasAbiertas }}</td>
                    <td>{{ r.fallasAltas }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

      <div class="card mt">
       <h3>🔔 Seguimiento de mantenimientos</h3>
<p class="muted">
  Solo se calcula con servicios que registraste como COMPLETADOS en Mantenimientos.
  Los servicios sin registro aparecen en gris como "Sin historial" y no cuentan para el riesgo.
</p>
        @if (p.alertas.length === 0) {
          <p class="muted">Toda la flota está al día. ✅</p>
        } @else {
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>Vehículo</th><th>Servicio</th><th>Estado</th>
                  <th>Km actual</th><th>Próximo a los</th><th>Km restantes</th>
                  <th>Fecha límite</th><th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                @for (a of p.alertas; track a.vehiculoId + '-' + a.tipo) {
                  <tr>
                    <td><strong>{{ a.placa }}</strong></td>
                    <td>{{ a.tipo }}</td>
                    <td><span class="badge" [attr.data-v]="a.estado">{{ a.estado }}</span></td>
                    <td>{{ a.kmActual | number: '1.0-0' }}</td>
                    <td>
                      @if (a.kmProximo !== null) { {{ a.kmProximo | number: '1.0-0' }} km } @else { — }
                    </td>
                    <td>
                      @if (a.kmRestantes !== null) { {{ a.kmRestantes | number: '1.0-0' }} } @else { — }
                    </td>
                    <td>
                      @if (a.fechaProxima) { {{ a.fechaProxima | date: 'dd/MM/yyyy' }} } @else { — }
                    </td>
                    <td class="muted">{{ a.detalle }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <p class="muted">Km restantes en negativo significa que ya se excedió el intervalo.</p>
        }
      </div>
    }

    @if (data(); as d) {
      <div class="card mt">
        <h3>📅 Mantenimientos programados (próximos 7 días)</h3>
        @if (d.alertas.length === 0) {
          <p class="muted">No hay mantenimientos programados próximos.</p>
        } @else {
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr><th>Fecha</th><th>Vehículo</th><th>Tipo</th><th>Estado</th></tr>
              </thead>
              <tbody>
                @for (a of d.alertas; track a.id) {
                  <tr>
                    <td>{{ a.fecha | date: 'dd/MM/yyyy' }}</td>
                    <td>{{ a.vehiculo.placa }}</td>
                    <td>{{ a.tipo.nombre }}</td>
                    <td><span class="badge" [attr.data-v]="a.estado">{{ a.estado }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

      <div class="two-col">
        <div class="card">
          <h3>Costo por vehículo</h3>
          @if (d.costosPorVehiculo.length === 0) {
            <p class="muted">Sin datos.</p>
          } @else {
            <table class="table">
              <thead><tr><th>Placa</th><th>Total</th></tr></thead>
              <tbody>
                @for (c of d.costosPorVehiculo; track c.placa) {
                  <tr><td>{{ c.placa }}</td><td>S/ {{ c.total | number: '1.2-2' }}</td></tr>
                }
              </tbody>
            </table>
          }
        </div>

        <div class="card">
          <h3>Fallas por vehículo</h3>
          @if (d.fallasPorVehiculo.length === 0) {
            <p class="muted">Sin datos.</p>
          } @else {
            <table class="table">
              <thead><tr><th>Placa</th><th>Fallas</th></tr></thead>
              <tbody>
                @for (f of d.fallasPorVehiculo; track f.placa) {
                  <tr><td>{{ f.placa }}</td><td>{{ f.total }}</td></tr>
                }
              </tbody>
            </table>
          }
        </div>
      </div>
    }
  `,
})
export class DashboardPage {
  private service = inject(DashboardService);
  private prediccionService = inject(PrediccionService);

  data = signal<Dashboard | null>(null);
  pred = signal<Prediccion | null>(null);
  error = signal('');

vencidos = computed(() => this.pred()?.alertas.filter((a) => a.estado === 'VENCIDO').length ?? 0);
proximos = computed(() => this.pred()?.alertas.filter((a) => a.estado === 'PROXIMO').length ?? 0);

  constructor() {
    this.service.resumen().subscribe({
      next: (d) => this.data.set(d),
      error: (e) => this.error.set(mensajeError(e)),
    });
    this.prediccionService.calcular().subscribe({
      next: (p) => this.pred.set(p),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }
}