import { Component, inject, OnInit, signal } from '@angular/core';
import { UiCard } from '../../shared/components/ui-card/ui-card';
import { CommonModule } from '@angular/common';
import { WorkoutService } from '../workouts/services/workout.service';
import { AuthService } from '../../core/services/auth.service';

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

    // Calcular el offset del calendario para el mes actual
    const hoy = new Date();
    const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    // getDay() devuelve 0=domingo, convertimos a lunes=0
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
          entrenado: data.diasEntrenadosMes.includes(i + 1),
          hoy: i + 1 === diaActual
        }));

        this.diasMes.set(calendarioConstruido);
        this.estadisticasMusculos.set(data.estadisticasMusculos);
        this.datosComputo.set(data.datosComputo);
        this.ultimoEntrenamiento.set(data.ultimoEntrenamiento);
        this.logroUltimaRutina.set(data.logroUltimaRutina);

        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar el resumen del dashboard:', err);
        this.loading.set(false);
      }
    });
  }
}