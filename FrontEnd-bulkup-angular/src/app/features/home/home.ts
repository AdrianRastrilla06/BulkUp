import { Component, inject, OnInit, signal } from '@angular/core';
import { UiCard } from '../../shared/components/ui-card/ui-card';
import { CommonModule } from '@angular/common';
import { WorkoutService } from '../workouts/services/workout.service';
import { AuthService } from '../../core/services/auth.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [UiCard, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private workoutService = inject(WorkoutService);
  private authService = inject(AuthService);

  loading = signal(true);
  chartInstance: any = null;
  // Calendario
  diasSemanaNombres = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  offsetDias: any[] = [];
  diasMes = signal<any[]>([]);

  // Tarjetas
  estadisticasMusculos = signal<any[]>([]);
  vistaComputo = signal<'semana' | 'mes'>('semana');
  datosComputo = signal<any>({ semana: {}, mes: {} });
  ultimoEntrenamiento = signal<any>({});
  logroUltimaRutina = signal<any>({});

  ngOnInit(): void {
    const idUsuario = this.authService.currentUser()?.id;

    if (!idUsuario) {
      console.warn('No hay usuario logueado en el dashboard.');
      this.loading.set(false);
      return;
    }

    const hoy = new Date();
    const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const diaSemana = primerDiaMes.getDay();
    const offsetLunes = diaSemana === 0 ? 6 : diaSemana - 1;
    this.offsetDias = new Array(offsetLunes);

    this.cargarDatosReales(idUsuario);
  }

  cargarDatosReales(idUsuario: number): void {
    this.workoutService.getDashboardResumen(idUsuario).subscribe({
      next: (data) => {
        const diaActual = new Date().getDate();
        const diasEnMes = new Date(
          new Date().getFullYear(),
          new Date().getMonth() + 1,
          0
        ).getDate();

        const calendarioConstruido = Array.from({ length: diasEnMes }, (_, i) => ({
          dia: i + 1,
          entrenado: data.diasEntrenadosMes?.includes(i + 1),
          hoy: i + 1 === diaActual
        }));

        this.diasMes.set(calendarioConstruido);
        this.estadisticasMusculos.set(data.estadisticasMusculos || []);
        this.datosComputo.set(data.datosComputo || { semana: {}, mes: {} });
        this.ultimoEntrenamiento.set(data.ultimoEntrenamiento || {});
        this.logroUltimaRutina.set(data.logroUltimaRutina || {});

        this.loading.set(false);

        setTimeout(() => {
          this.renderizarGrafico(data.graficaVolumen);
        }, 0);
      },
      error: (err) => {
        console.error('Error al cargar el resumen del dashboard:', err);
        this.loading.set(false);
      }
    });
  }

  renderizarGrafico(datosGrafica: any): void {
    const ctx = document.getElementById('volumenChart') as HTMLCanvasElement;
    if (!ctx) return;

    // reseteo de la grafica anterior (evita errores al recargar)
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    // mock de los datos futura conexion real
    const labels = datosGrafica?.fechas || ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'];
    const dataVolumen = datosGrafica?.volumenes || [3200, 4500, 4100, 5800];

    this.chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Volumen (kg)',
          data: dataVolumen,
          borderColor: '#2563EB',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#2563EB',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1F2937',
            padding: 12,
            titleFont: { size: 13 },
            bodyFont: { size: 14, weight: 'bold' },
            displayColors: false,
            callbacks: {
              label: (context) => `${context.parsed.y} kg`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#F3F4F6' },
            border: { display: false }
          },
          x: {
            grid: { display: false },
            border: { display: false }
          }
        }
      }
    });
  }
}