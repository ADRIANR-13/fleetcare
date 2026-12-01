import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { mensajeError } from '../../core/error-utils';
import { CostoPorVehiculo, FallasPorVehiculo, Prediccion } from '../../core/models/models';
import { PrediccionService } from '../../core/services/prediccion.service';
import { ReporteService } from '../../core/services/reporte.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-reportes',
  imports: [DecimalPipe, DatePipe],
  template: `
    <div class="page-header">
      <h2>Reportes</h2>
      <button class="btn" (click)="descargarPdf()" [disabled]="generando()">
        {{ generando() ? 'Generando...' : '📄 Descargar PDF' }}
      </button>
    </div>

    @if (error()) {
      <div class="alert-error">{{ error() }}</div>
    }

    <div class="card table-wrapper">
      <h3>Riesgo de avería por vehículo</h3>
      @if (!pred() || pred()!.riesgos.length === 0) {
        <p class="muted">Sin datos.</p>
      } @else {
        <table class="table">
          <thead>
            <tr><th>Vehículo</th><th>Riesgo</th><th>Puntaje</th><th>Vencidos</th><th>Próximos</th><th>Fallas abiertas</th></tr>
          </thead>
          <tbody>
            @for (r of pred()!.riesgos; track r.vehiculoId) {
              <tr>
                <td><strong>{{ r.placa }}</strong></td>
                <td><span class="badge" [attr.data-v]="r.nivel">{{ r.nivel }}</span></td>
                <td>{{ r.puntaje }}</td>
                <td>{{ r.vencidos }}</td>
                <td>{{ r.proximos }}</td>
                <td>{{ r.fallasAbiertas }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>

    <div class="card table-wrapper mt">
      <h3>Mantenimientos vencidos o próximos</h3>
      @if (!pred() || pred()!.alertas.length === 0) {
        <p class="muted">Toda la flota está al día.</p>
      } @else {
        <table class="table">
          <thead>
            <tr><th>Vehículo</th><th>Servicio</th><th>Estado</th><th>Km actual</th><th>Próximo a los</th><th>Fecha límite</th></tr>
          </thead>
          <tbody>
            @for (a of pred()!.alertas; track a.vehiculoId + '-' + a.tipo) {
              <tr>
                <td><strong>{{ a.placa }}</strong></td>
                <td>{{ a.tipo }}</td>
                <td><span class="badge" [attr.data-v]="a.estado">{{ a.estado }}</span></td>
                <td>{{ a.kmActual | number: '1.0-0' }}</td>
                <td>@if (a.kmProximo !== null) { {{ a.kmProximo | number: '1.0-0' }} km } @else { — }</td>
                <td>@if (a.fechaProxima) { {{ a.fechaProxima | date: 'dd/MM/yyyy' }} } @else { — }</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>

    <div class="two-col">
      <div class="card table-wrapper">
        <h3>Costo de mantenimiento por vehículo</h3>
        @if (costos().length === 0) {
          <p class="muted">Sin datos (solo cuentan los mantenimientos COMPLETADOS).</p>
        } @else {
          <table class="table">
            <thead><tr><th>Placa</th><th>Total</th></tr></thead>
            <tbody>
              @for (c of costos(); track c.placa) {
                <tr><td>{{ c.placa }}</td><td>S/ {{ c.total | number: '1.2-2' }}</td></tr>
              }
            </tbody>
          </table>
        }
      </div>

      <div class="card table-wrapper">
        <h3>Cantidad de fallas por vehículo</h3>
        @if (fallas().length === 0) {
          <p class="muted">Sin datos.</p>
        } @else {
          <table class="table">
            <thead><tr><th>Placa</th><th>Fallas</th></tr></thead>
            <tbody>
              @for (f of fallas(); track f.placa) {
                <tr><td>{{ f.placa }}</td><td>{{ f.total }}</td></tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>
  `,
})
export class Reportes {
  private service = inject(ReporteService);
  private prediccionService = inject(PrediccionService);
  private auth = inject(AuthService);

  costos = signal<CostoPorVehiculo[]>([]);
  fallas = signal<FallasPorVehiculo[]>([]);
  pred = signal<Prediccion | null>(null);
  error = signal('');
  generando = signal(false);

  constructor() {
    this.service.costos().subscribe({
      next: (d) => this.costos.set(d),
      error: (e) => this.error.set(mensajeError(e)),
    });
    this.service.fallas().subscribe({
      next: (d) => this.fallas.set(d),
      error: (e) => this.error.set(mensajeError(e)),
    });
    this.prediccionService.calcular().subscribe({
      next: (p) => this.pred.set(p),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }

  async descargarPdf(): Promise<void> {
    this.generando.set(true);
    try {
      // Se carga la librería solo cuando se pulsa el botón (carga diferida)
      const { jsPDF } = await import('jspdf');
      const autoTable = (await import('jspdf-autotable')).default;

      const doc = new jsPDF();
      const ahora = new Date();
      let y = 20;

      doc.setFontSize(18);
      doc.setTextColor(30);
      doc.text('FleetCare - Reporte de flota', 14, y);
      doc.setFontSize(10);
      doc.setTextColor(110);
      doc.text(
        `Generado el ${ahora.toLocaleDateString('es-PE')} ${ahora.toLocaleTimeString('es-PE')} por ${this.auth.username()}`,
        14,
        y + 7,
      );
      y += 20;

      const tabla = (titulo: string, head: string[], body: (string | number)[][]) => {
        if (y > 245) {
          doc.addPage();
          y = 20;
        }
        doc.setFontSize(13);
        doc.setTextColor(30);
        doc.text(titulo, 14, y);

        if (body.length === 0) {
          doc.setFontSize(10);
          doc.setTextColor(120);
          doc.text('Sin datos.', 14, y + 7);
          y += 18;
          return;
        }

        autoTable(doc, {
          startY: y + 4,
          head: [head],
          body,
          headStyles: { fillColor: [30, 94, 255] },
          styles: { fontSize: 9 },
          margin: { left: 14, right: 14 },
        });
        y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
      };

      const p = this.pred();

      tabla(
        '1. Riesgo de averia por vehiculo',
        ['Vehiculo', 'Riesgo', 'Puntaje', 'Vencidos', 'Proximos', 'Fallas abiertas', 'Fallas altas'],
        (p?.riesgos ?? []).map((r) => [
          r.placa, r.nivel, r.puntaje, r.vencidos, r.proximos, r.fallasAbiertas, r.fallasAltas,
        ]),
      );

      tabla(
        '2. Mantenimientos vencidos o proximos',
        ['Vehiculo', 'Servicio', 'Estado', 'Km actual', 'Proximo a los', 'Fecha limite'],
        (p?.alertas ?? []).map((a) => [
          a.placa,
          a.tipo,
          a.estado,
          Math.round(a.kmActual).toLocaleString('es-PE'),
          a.kmProximo !== null ? Math.round(a.kmProximo).toLocaleString('es-PE') + ' km' : '-',
          a.fechaProxima ? new Date(a.fechaProxima + 'T00:00:00').toLocaleDateString('es-PE') : '-',
        ]),
      );

      tabla(
        '3. Costo de mantenimiento por vehiculo',
        ['Placa', 'Total (S/)'],
        this.costos().map((c) => [
          c.placa,
          Number(c.total).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        ]),
      );

      tabla(
        '4. Cantidad de fallas por vehiculo',
        ['Placa', 'Fallas'],
        this.fallas().map((f) => [f.placa, f.total]),
      );

      // Numeración de páginas
      const total = doc.getNumberOfPages();
      for (let i = 1; i <= total; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(140);
        doc.text(`Pagina ${i} de ${total}`, 105, 290, { align: 'center' });
      }

      doc.save(`reporte-fleetcare-${ahora.toISOString().slice(0, 10)}.pdf`);
    } catch {
      this.error.set('No se pudo generar el PDF.');
    } finally {
      this.generando.set(false);
    }
  }
}