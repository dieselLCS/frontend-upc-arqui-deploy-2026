import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { MenuComponent } from '../../menu/menu.component';
import { HabitacionGrafico } from '../../models/habitacion-grafico';
import { HabitacionService } from '../../services/habitacion-service';

@Component({
  selector: 'app-reporte-habitacion',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatCardModule, MatIconModule, BaseChartDirective, MenuComponent],
  templateUrl: './reporte-habitacion.html',
  styleUrl: './reporte-habitacion.css',
})
export class ReporteHabitacion implements OnInit {

  private service = inject(HabitacionService);

  // Chart.js necesita el navegador (canvas): en el prerender del servidor no se dibuja
  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // Totales para las tarjetas de resumen
  total = signal(0);
  disponibles = signal(0);
  ocupadas = signal(0);

  // GRÁFICO 1: BARRAS - HABITACIONES POR TIPO
  barTipoData = signal<ChartConfiguration<'bar'>['data']>({ labels: [], datasets: [] });
  barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };

  // GRÁFICO 2: DONA - HABITACIONES POR ESTADO
  doughnutEstadoData = signal<ChartConfiguration<'doughnut'>['data']>({ labels: [], datasets: [] });
  doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };

  // GRÁFICO 3: BARRA HORIZONTAL - HABITACIONES POR PISO
  barPisoData = signal<ChartConfiguration<'bar'>['data']>({ labels: [], datasets: [] });
  horizontalBarOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: { legend: { display: false } },
    scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };

  ngOnInit() {
    this.cargarTipo();
    this.cargarEstado();
    this.cargarPiso();
  }

  cargarTipo() {
    this.service.cantidadPorTipo().subscribe({
      next: (data) => {
        this.barTipoData.set({
          labels: data.map((x) => x.etiqueta),
          datasets: [{
            data: data.map((x) => x.cantidad),
            label: 'Habitaciones',
            backgroundColor: 'rgba(54, 162, 235, 0.7)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
          }],
        });
        this.total.set(this.sumar(data));
      },
      error: (e) => console.error('Error al cargar habitaciones por tipo:', e),
    });
  }

  cargarEstado() {
    // Color fijo por estado para que coincida con la consulta (verde / rojo / naranja)
    const colores: Record<string, string> = {
      Disponible: 'rgba(26, 127, 55, 0.8)',
      Ocupada: 'rgba(180, 35, 24, 0.8)',
      Mantenimiento: 'rgba(230, 145, 0, 0.8)',
    };
    this.service.cantidadPorEstado().subscribe({
      next: (data) => {
        this.doughnutEstadoData.set({
          labels: data.map((x) => x.etiqueta),
          datasets: [{
            data: data.map((x) => x.cantidad),
            label: 'Habitaciones',
            backgroundColor: data.map((x) => colores[x.etiqueta] ?? 'rgba(153, 102, 255, 0.8)'),
            borderWidth: 2,
          }],
        });
        this.disponibles.set(data.find((x) => x.etiqueta === 'Disponible')?.cantidad ?? 0);
        this.ocupadas.set(data.find((x) => x.etiqueta === 'Ocupada')?.cantidad ?? 0);
      },
      error: (e) => console.error('Error al cargar habitaciones por estado:', e),
    });
  }

  cargarPiso() {
    this.service.cantidadPorPiso().subscribe({
      next: (data) => {
        this.barPisoData.set({
          labels: data.map((x) => x.etiqueta),
          datasets: [{
            data: data.map((x) => x.cantidad),
            label: 'Habitaciones',
            backgroundColor: 'rgba(153, 102, 255, 0.7)',
            borderColor: 'rgba(153, 102, 255, 1)',
            borderWidth: 1,
          }],
        });
      },
      error: (e) => console.error('Error al cargar habitaciones por piso:', e),
    });
  }

  private sumar(data: HabitacionGrafico[]): number {
    return data.reduce((acc, x) => acc + x.cantidad, 0);
  }
}
