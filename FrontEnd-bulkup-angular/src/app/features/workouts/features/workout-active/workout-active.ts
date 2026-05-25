import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WorkoutService } from '../../services/workout.service';
import { catchError, forkJoin, of } from 'rxjs';
import { UiConfirmModal } from '../../../../shared/components/ui-confirm-modal/ui-confirm-modal';
import { AuthService } from '../../../../core/services/auth.service';
@Component({
  selector: 'app-workout-active',
  standalone: true,
  imports: [CommonModule, FormsModule, UiConfirmModal],
  templateUrl: './workout-active.html',
  styleUrl: './workout-active.css'
})
export class WorkoutActive implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private workoutService = inject(WorkoutService);
  private authService = inject(AuthService);

  // estados
  loading = signal(true);
  isSaving = signal(false); // estado guardado para bbdd
  rutinaInfo = signal<any>(null); // datos de la bbdd
  ejerciciosActivos = signal<any[]>([]); // array de los ejercicios que hay que cargar

  // Estado de la sesión
  sesionIniciada = signal(false);
  pesoCorporalInput = signal<number | null>(null);
  ultimoPesoConocido = signal<number>(75.5);

  // Contador
  tiempoFormateado = signal('00:00');
  volumenTotal = signal(0);
  seriesCompletadas = signal(0);

  // --- SEÑALES PARA EL MODAL DE CONFIRMACIÓN ---
  showModal = signal(false);
  modalConfig = signal({
    title: '',
    message: '',
    type: 'info' as 'info' | 'danger' | 'success',
    icon: '',
    action: () => { }
  });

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
        const ejerciciosPreparados = (data.rutinaEjercicios || []).map((rel: any) => {

          // busqueda de errores
          const dataEjercicio = rel.ejercicio || rel.idEjercicio;
          let ejercicioIRI = '';

          // se saca la iri a prueba de fallos
          if (dataEjercicio) {
            if (typeof dataEjercicio === 'string') {
              ejercicioIRI = dataEjercicio.startsWith('/api/') ? dataEjercicio : `/api/ejercicios/${dataEjercicio}`;
            } else if (typeof dataEjercicio === 'number') {
              ejercicioIRI = `/api/ejercicios/${dataEjercicio}`;
            } else if (dataEjercicio['@id']) {
              ejercicioIRI = dataEjercicio['@id'];
            } else if (dataEjercicio.id) {
              ejercicioIRI = `/api/ejercicios/${dataEjercicio.id}`;
            }
          }

          // limpieza por si trae el dominio "http://127.0.0.1..."
          if (ejercicioIRI) {
            ejercicioIRI = ejercicioIRI.replace(/^(?:\/\/|[^\/]+)*\//, '/');
          }

          return {
            relacionId: rel.id,
            nombreEjercicio: dataEjercicio?.nombre || 'Ejercicio',
            ejercicioIRI: ejercicioIRI,
            series: (rel.repsObjetivo || []).map((reps: number) => ({
              objetivoReps: reps,
              kg: null,
              repsLogradas: reps, // reps por defecto
              esfuerzo: null,
              calidad: null,
              completada: false
            }))
          };
        });

        this.ejerciciosActivos.set(ejerciciosPreparados);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar la rutina', err);
        this.loading.set(false);
      }
    });
  }

  // popups inicio
  usarUltimoPeso(): void {
    this.pesoCorporalInput.set(this.ultimoPesoConocido());
    this.comenzarEntrenamiento();
  }

  comenzarEntrenamiento(): void {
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

  // ==========================================
  // LÓGICA DEL MODAL Y GUARDADO
  // ==========================================

  alConfirmarModal(): void {
    this.showModal.set(false);
    this.modalConfig().action();
  }

  terminarEntrenamiento(): void {
    // recolectar las series completadas
    let seriesParaGuardar: any[] = [];
    this.ejerciciosActivos().forEach(ejercicio => {
      ejercicio.series.forEach((serie: any, index: number) => {
        if (serie.completada) {
          seriesParaGuardar.push({
            ...serie,
            ejercicioIRI: ejercicio.ejercicioIRI,
            serieNumero: index + 1
          });
        }
      });
    });

    if (seriesParaGuardar.length === 0) {
      this.modalConfig.set({
        title: 'Sin series completadas',
        message: 'No has marcado ninguna serie con el check verde. Registra algo de esfuerzo antes de terminar.',
        type: 'danger',
        icon: 'ti ti-alert-triangle',
        action: () => { }
      });
      this.showModal.set(true);
      return;
    }

    this.modalConfig.set({
      title: '¿Terminar y Guardar?',
      message: 'Se registrará todo el volumen y volverás a la pantalla principal.',
      type: 'success',
      icon: 'ti ti-device-floppy',
      action: () => this.ejecutarGuardado(seriesParaGuardar)
    });
    this.showModal.set(true);
  }

  descartarEntrenamiento(): void {
    this.modalConfig.set({
      title: '¿Descartar Entrenamiento?',
      message: 'Todo el progreso, los tiempos y las series marcadas en esta sesión se perderán para siempre.',
      type: 'danger',
      icon: 'ti ti-trash',
      action: () => this.ejecutarDescarte()
    });
    this.showModal.set(true);
  }

  ejecutarDescarte(): void {
    this.detenerCronometro();
    // Navegamos directamente fuera sin guardar nada
    this.router.navigate(['/entrenamiento']);
  }

  ejecutarGuardado(seriesParaGuardar: any[]): void {
    this.isSaving.set(true);
    this.detenerCronometro();

    const rutinaIRI = `/api/rutinas/${this.rutinaInfo().id}`;
    const fechaActual = new Date().toISOString();

    //id del usuario actual
    const userId = this.authService.currentUser()?.id;

    // datos de la sesion principal
    const payloadSesion = {
      fecha: fechaActual,
      pesoCorporalMomento: this.pesoCorporalInput() || 0,
      idRutina: rutinaIRI,
      tiempo: this.segundosTranscurridos,
      idUsuario: `/api/usuarios/${userId}`
    };

    // peticion para crear la sesion
    this.workoutService.createSession(payloadSesion).subscribe({
      next: (sesionCreada) => {
        const sesionIRI = sesionCreada['@id'] || `/api/sesiones/${sesionCreada.id}`;
        this.guardarResultados(sesionIRI, seriesParaGuardar);
      },
      error: (err) => {
        console.error('Error al crear la sesión principal:', err);
        // Si falla la conexión, también podemos usar el modal
        this.modalConfig.set({
          title: 'Error de conexión',
          message: 'Hubo un problema al contactar con la base de datos.',
          type: 'danger',
          icon: 'ti ti-wifi-off',
          action: () => { }
        });
        this.showModal.set(true);
        this.isSaving.set(false);
        this.iniciarCronometro();
      }
    });
  }

  // logica de guardado de resultados por cada serie
  private guardarResultados(sesionIRI: string, series: any[]): void {
    const peticiones = series.map(serie => {
      const payloadResultado = {
        serieNumero: serie.serieNumero,
        tipoSerie: 'normal',
        pesoLogrado: serie.kg || 0,
        repsLogrado: serie.repsLogradas || 0,
        esfuerzoSerie: serie.esfuerzo || 0,
        calidadSerie: serie.calidad || 0,
        idSesion: sesionIRI,
        idEjercicio: serie.ejercicioIRI
      };

      // enviar cada serie
      return this.workoutService.createExerciseResult(payloadResultado).pipe(
        catchError(err => {
          console.error('Error guardando serie del ejercicio:', err);
          return of(null);
        })
      );
    });

    // lanzar todas juntas
    forkJoin(peticiones).subscribe(() => {
      this.isSaving.set(false);
      this.router.navigate(['/entrenamiento']);
    });
  }
}