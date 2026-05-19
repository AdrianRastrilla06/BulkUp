import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WorkoutService } from '../../services/workout.service';

@Component({
  selector: 'app-workout-active',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './workout-active.html',
  styleUrl: './workout-active.css'
})
export class WorkoutActive implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private workoutService = inject(WorkoutService);

  // estados
  loading = signal(true);
  rutinaInfo = signal<any>(null); // datos de la bbdd
  ejerciciosActivos = signal<any[]>([]); // array de los ejercicios que hay que cargar

  // Estado de la sesión
  sesionIniciada = signal(false);
  pesoCorporalInput = signal<number | null>(null);
  ultimoPesoConocido = signal<number>(75.5);

  //Contador
  tiempoFormateado = signal('00:00');
  volumenTotal = signal(0);
  seriesCompletadas = signal(0);

  private cronometroInterval: any;
  private segundosTranscurridos = 0;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.cargarRutinaParaEntrenar(id);
    }
  }

  ngOnDestroy(): void {
    this.detenerCronometro();
  }

  cargarRutinaParaEntrenar(id: string): void {
    this.workoutService.getById(id).subscribe({
      next: (data) => {
        this.rutinaInfo.set({ titulo: data.titulo, id: data.id });

        // plantilla a rellenar
        const ejerciciosPreparados = (data.rutinaEjercicios || []).map((rel: any) => ({
          relacionId: rel.id,
          nombreEjercicio: rel.ejercicio?.nombre || rel.idEjercicio?.nombre || 'Ejercicio',
          series: (rel.repsObjetivo || []).map((reps: number) => ({
            objetivoReps: reps,
            kg: null,
            repsLogradas: reps, // reps por defecto
            esfuerzo: null,
            calidad: null,
            completada: false
          }))
        }));

        this.ejerciciosActivos.set(ejerciciosPreparados);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar la rutina', err);
        this.loading.set(false);
      }
    });
  }

  // popups
  usarUltimoPeso(): void {
    this.pesoCorporalInput.set(this.ultimoPesoConocido());
    this.comenzarEntrenamiento();
  }

  comenzarEntrenamiento(): void {
    const peso = this.pesoCorporalInput() || 0;
    console.log('Entrenamiento iniciado con peso:', peso);
    this.sesionIniciada.set(true);
    this.iniciarCronometro();
  }

  // Cronometro
  iniciarCronometro(): void {
    this.cronometroInterval = setInterval(() => {
      this.segundosTranscurridos++;
      this.actualizarReloj();
    }, 1000);
  }

  detenerCronometro(): void {
    if (this.cronometroInterval) {
      clearInterval(this.cronometroInterval);
    }
  }

  actualizarReloj(): void {
    const hrs = Math.floor(this.segundosTranscurridos / 3600);
    const mins = Math.floor((this.segundosTranscurridos % 3600) / 60);
    const secs = this.segundosTranscurridos % 60;

    const formatoMins = mins.toString().padStart(2, '0');
    const formatoSecs = secs.toString().padStart(2, '0');

    if (hrs > 0) {
      this.tiempoFormateado.set(`${hrs}:${formatoMins}:${formatoSecs}`);
    } else {
      this.tiempoFormateado.set(`${formatoMins}:${formatoSecs}`);
    }
  }

  // Series y volumen sumados
  toggleSerie(serie: any): void {
    serie.completada = !serie.completada;

    // se fuerza la vista para actualizar el dato
    this.ejerciciosActivos.set([...this.ejerciciosActivos()]);
    this.recalcularTotales();
  }

  recalcularTotales(): void {
    let calculoVolumen = 0;
    let calculoSeries = 0;

    this.ejerciciosActivos().forEach(ejercicio => {
      ejercicio.series.forEach((serie: any) => {
        if (serie.completada) {
          calculoSeries++;
          const peso = serie.kg || 0;
          const repeticiones = serie.repsLogradas || 0;
          calculoVolumen += (peso * repeticiones);
        }
      });
    });

    this.volumenTotal.set(calculoVolumen);
    this.seriesCompletadas.set(calculoSeries);
  }

  // Acabar el entrenamiento
  terminarEntrenamiento(): void {
    if (confirm('¿Seguro que quieres terminar el entrenamiento?')) {
      this.detenerCronometro();
      console.log('Datos listos para enviar al backend:', this.ejerciciosActivos());
      // Aquí haremos la petición HTTP en la Fase 2
      alert('Entrenamiento simulado como terminado. Revisa la consola.');
      this.router.navigate(['/entrenamiento']);
    }
  }
}