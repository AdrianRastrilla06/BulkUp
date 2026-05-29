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

        const ejerciciosPreparados = (data.rutinaEjercicios || []).map((rel: any) => {
          const dataEjercicio = rel.ejercicio || rel.idEjercicio;
          let ejercicioIRI = '';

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

          if (ejercicioIRI) ejercicioIRI = ejercicioIRI.replace(/^(?:\/\/|[^\/]+)*\//, '/');

          return {
            relacionId: rel.id,
            nombreEjercicio: dataEjercicio?.nombre || 'Ejercicio',
            ejercicioIRI: ejercicioIRI,
            series: (rel.repsObjetivo || []).map((reps: number) => ({
              objetivoReps: reps,
              kg: null,
              pesoAnterior: null,
              repsLogradas: reps,
              esfuerzo: null,
              calidad: null,
              completada: false
            }))
          };
        });

        this.ejerciciosActivos.set(ejerciciosPreparados);

        this.cargarHistorialAnterior(data.id);
      },
      error: (err) => {
        console.error('Error al cargar la rutina', err);
        this.loading.set(false);
      }
    });
  }

  cargarHistorialAnterior(idRutina: number): void {
    const userId = this.authService.currentUser()?.id;
    if (!userId) {
      this.loading.set(false);
      return;
    }

    this.workoutService.getLastSession(userId, idRutina).subscribe({
      next: (res) => {
        const sesiones = res['hydra:member'] || res;

        if (sesiones && sesiones.length > 0) {
          const ultimaSesion = sesiones[0];
          const sesionIri = ultimaSesion['@id'] || `/api/sesiones/${ultimaSesion.id}`;

          this.ultimoPesoConocido.set(ultimaSesion.pesoCorporalMomento || 75.5);
          this.pesoCorporalInput.set(ultimaSesion.pesoCorporalMomento || null);

          this.workoutService.getSessionResults(sesionIri).subscribe({
            next: (resResultados) => {
              const resultados = resResultados['hydra:member'] || resResultados;
              this.aplicarHistorialAPlantilla(resultados);
              this.loading.set(false);
            },
            error: () => this.loading.set(false)
          });
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  aplicarHistorialAPlantilla(resultadosAntiguos: any[]): void {
    const ejercicios = this.ejerciciosActivos();

    ejercicios.forEach(ej => {
      const historialEjercicio = resultadosAntiguos.filter(r =>
        r.idEjercicio === ej.ejercicioIRI || (r.idEjercicio && r.idEjercicio['@id'] === ej.ejercicioIRI)
      );

      if (historialEjercicio.length > 0) {
        ej.series.forEach((serie: any, index: number) => {
          const resultadoAnterior = historialEjercicio.find(r => r.serieNumero === (index + 1));

          if (resultadoAnterior) {
            serie.pesoAnterior = resultadoAnterior.pesoLogrado;
            serie.kg = resultadoAnterior.pesoLogrado;
          }
        });
      }
    });

    this.ejerciciosActivos.set([...ejercicios]);
    this.recalcularTotales();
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

  //LOGICA DE GUARDADO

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