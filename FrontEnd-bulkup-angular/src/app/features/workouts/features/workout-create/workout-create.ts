import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { WorkoutService } from '../../services/workout.service';
import { ExerciseService } from '../../../profile/services/exercise.service';
import { UiCard } from '../../../../shared/components/ui-card/ui-card';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';

/**
 * @description Componente encargado de la creación de nuevas rutinas de entrenamiento.
 * Gestiona un flujo de dos pasos: definición de datos y selección de ejercicios. [cite: 2025-10-27]
 */
@Component({
  selector: 'app-workout-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiCard],
  templateUrl: './workout-create.html',
  styleUrl: './workout-create.css'
})
export class WorkoutCreate implements OnInit {
  private fb = inject(FormBuilder);
  private workoutService = inject(WorkoutService);
  private exerciseService = inject(ExerciseService);
  private router = inject(Router);
  private authService = inject(AuthService);

  /** @description Controla si se muestra el formulario inicial (1) o el selector de ejercicios (2). [cite: 2025-10-27] */
  pasoActual = signal(1);

  /** @description Almacena todos los ejercicios recuperados de la base de datos. [cite: 2025-10-27] */
  todosLosEjercicios = signal<any[]>([]);

  /** @description Texto de búsqueda para filtrar la lista de ejercicios. [cite: 2025-10-27] */
  filtroNombre = signal('');

  /** @description Listado de IDs de los ejercicios seleccionados por el usuario. [cite: 2025-10-27] */
  idsSeleccionados = signal<number[]>([]);

  /** @description Filtra dinámicamente los ejercicios según el nombre introducido en el buscador. [cite: 2025-10-27] */
  ejerciciosFiltrados = computed(() => {
    const busqueda = this.filtroNombre().toLowerCase();
    return this.todosLosEjercicios().filter(ej => {
      const nombreSeguro = ej.nombre || '';
      return nombreSeguro.toLowerCase().includes(busqueda);
    });
  });

  /** @description Formulario para capturar el título y la descripción de la rutina. [cite: 2025-10-27] */
  workoutForm: FormGroup = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: [''],
    esPublico: [true]
  });

  /**
   * @description Inicialización del componente: carga los ejercicios disponibles.
   */
  /**
     * @description Inicialización del componente: carga los ejercicios disponibles.
     */
  ngOnInit(): void {
    this.exerciseService.getAll().subscribe({
      next: (data: any) => {
        const listado = data && data['hydra:member'] ? data['hydra:member'] : data;
        this.todosLosEjercicios.set(Array.isArray(listado) ? listado : []);
        console.log('✅ ÉXITO - Datos recibidos:', listado);
      },
      error: (err) => {
        console.error('❌ ERROR CRÍTICO del Backend:', err);
      }
    });
  }

  /**
   * @description Avanza a la pantalla de selección de ejercicios.
   */
  irAPaso2(): void {
    if (this.workoutForm.valid) this.pasoActual.set(2);
  }

  /**
   * @description Gestiona la selección y deselección de ejercicios en la lista.
   * @param {number} id Identificador del ejercicio seleccionado.
   */
  toggleEjercicio(id: number): void {
    this.idsSeleccionados.update(ids =>
      ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]
    );
  }

  /**
   * @description Ejecuta el guardado final de la rutina y sus vinculaciones.
   * Proceso:
   * 1. Crea la rutina principal en Symfony.
   * 2. Extrae el IRI de forma segura (soporta JSON-LD y JSON plano).
   * 3. Crea todas las relaciones en la tabla intermedia de forma corriente.
   */
  finalizarGuardado(): void {
    const creadorIRI = this.authService.currentUser()?.iri || '/api/usuarios/6';

    const payload = {
      titulo: this.workoutForm.value.titulo,
      descripcion: this.workoutForm.value.descripcion,
      esPublico: this.workoutForm.value.esPublico ? 1 : 0,
      idCreador: creadorIRI
    };

    this.workoutService.create(payload).subscribe({
      next: (rutina) => {
        const rawIRI = rutina['@id'] || `/api/rutinas/${rutina.id}`;
        const rutinaIRI = rawIRI.replace(/^(?:\/\/|[^\/]+)*\//, '/');

        // Si el usuario crea la rutina sin elegir ejercicios, redirigimos ya.
        if (this.idsSeleccionados().length === 0) {
          this.router.navigate(['/entrenamiento']);
          return;
        }

        const peticiones = this.idsSeleccionados().map((idEj, index) => {
          return this.workoutService.createRelation({
            orden: index + 1,
            repsObjetivo: [10, 10, 10],
            idRutina: rutinaIRI,
            idEjercicio: `/api/ejercicios/${idEj}`
          }).pipe(
            catchError(err => {
              console.error(`Error al vincular ejercicio ${idEj}:`, err);
              return of(null);
            })
          );
        });

        // Aseguramos que la redirección funcione ejecutándola al final del proceso
        forkJoin(peticiones).subscribe({
          next: () => {
            console.log('Ejercicios vinculados, redirigiendo...');
            this.router.navigate(['/entrenamiento']);
          },
          error: (err) => {
            console.error('Error fatal en el forkjoin', err);
            this.router.navigate(['/entrenamiento']);
          }
        });
      },
      error: (err) => {
        console.error('Error crítico al crear la rutina:', err);
        alert('No se pudo crear la rutina principal.');
      }
    });
  }
}