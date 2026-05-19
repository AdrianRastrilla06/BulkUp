import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router'; // Router incluido aquí
import { WorkoutService } from '../../services/workout.service';
import { ExerciseService } from '../../../profile/services/exercise.service';
import { UiCard } from '../../../../shared/components/ui-card/ui-card';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  selector: 'app-workout-detail',
  standalone: true, // <-- ESTO ES LO QUE ESTABA FALTANDO Y PROVOCABA EL ERROR JIT
  imports: [CommonModule, RouterLink, UiCard],
  templateUrl: './workout-detail.html',
  styleUrl: './workout-detail.css'
})
export class WorkoutDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private workoutService = inject(WorkoutService);
  private exerciseService = inject(ExerciseService);
  private router = inject(Router); // Para poder redirigir al borrar

  rutina = signal<any>(null);
  loading = signal(true);
  isEditing = signal(false);

  // --- SEÑALES PARA EL BUSCADOR DE EJERCICIOS ---
  mostrandoBuscador = signal(false);
  todosLosEjercicios = signal<any[]>([]);
  filtroNombre = signal('');
  ejerciciosFiltrados = computed(() => {
    const busqueda = this.filtroNombre().toLowerCase();
    return this.todosLosEjercicios().filter(ej => {
      const nombreSeguro = ej.nombre || '';
      return nombreSeguro.toLowerCase().includes(busqueda);
    });
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.cargarRutina(id);
      this.cargarEjerciciosDisponibles();
    }
  }

  cargarRutina(id: string): void {
    this.loading.set(true);
    this.workoutService.getById(id).subscribe({
      next: (data) => {
        if (data && data.rutinaEjercicios) {
          data.rutinaEjercicios = data.rutinaEjercicios.filter((relacion: any) => typeof relacion !== 'string');
          data.rutinaEjercicios = data.rutinaEjercicios.map((relacion: any) => {
            if (!relacion.repsObjetivo) {
              relacion.repsObjetivo = [];
            }
            return relacion;
          });
        }

        this.rutina.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar la rutina', err);
        this.loading.set(false);
      }
    });
  }

  cargarEjerciciosDisponibles(): void {
    this.exerciseService.getAll().subscribe((data: any) => {
      const listado = data && data['hydra:member'] ? data['hydra:member'] : data;
      this.todosLosEjercicios.set(Array.isArray(listado) ? listado : []);
    });
  }

  activarEdicion(): void {
    this.isEditing.set(true);
    this.mostrandoBuscador.set(false);
  }

  cancelarEdicion(): void {
    this.isEditing.set(false);
    this.mostrandoBuscador.set(false);
    this.cargarRutina(this.rutina().id.toString());
  }

  agregarSerie(relacion: any): void {
    const ultimasReps = relacion.repsObjetivo.length > 0
      ? relacion.repsObjetivo[relacion.repsObjetivo.length - 1]
      : 10;

    relacion.repsObjetivo.push(ultimasReps);
    this.rutina.set({ ...this.rutina() });
  }

  quitarSerie(relacion: any): void {
    if (relacion.repsObjetivo.length > 1) {
      relacion.repsObjetivo.pop();
    }
    this.rutina.set({ ...this.rutina() });
  }

  actualizarRepeticiones(relacion: any, index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const valor = parseInt(input.value, 10);
    if (!isNaN(valor) && valor > 0) {
      relacion.repsObjetivo[index] = valor;
    }
  }

  eliminarEjercicio(relacionId: number): void {
    if (confirm('¿Seguro que quieres eliminar este ejercicio de la rutina?')) {
      this.workoutService.deleteRelation(relacionId).subscribe({
        next: () => {
          const rutinaActual = this.rutina();
          rutinaActual.rutinaEjercicios = rutinaActual.rutinaEjercicios.filter((r: any) => r.id !== relacionId);
          this.rutina.set({ ...rutinaActual });
        },
        error: (err) => console.error('Error al eliminar', err)
      });
    }
  }

  agregarEjercicioARutina(idEjercicio: number): void {
    const rawIRI = this.rutina()['@id'] || `/api/rutinas/${this.rutina().id}`;
    const rutinaIRI = rawIRI.replace(/^(?:\/\/|[^\/]+)*\//, '/');

    const nuevaRelacion = {
      orden: this.rutina().rutinaEjercicios.length + 1,
      repsObjetivo: [10, 10, 10],
      idRutina: rutinaIRI,
      idEjercicio: `/api/ejercicios/${idEjercicio}`
    };

    this.workoutService.createRelation(nuevaRelacion).subscribe({
      next: () => {
        alert('¡Ejercicio añadido con éxito!');
        this.mostrandoBuscador.set(false);
        this.cargarRutina(this.rutina().id.toString());
      },
      error: (err) => console.error('Error al añadir ejercicio', err)
    });
  }

  guardarCambios(): void {
    this.loading.set(true);
    const peticiones = this.rutina().rutinaEjercicios.map((relacion: any) => {
      const arraySeguro = Array.isArray(relacion.repsObjetivo) ? relacion.repsObjetivo : [];
      return this.workoutService.updateRelation(relacion.id, {
        repsObjetivo: arraySeguro
      }).pipe(
        catchError(err => {
          console.error(`Error al actualizar la relación ${relacion.id}:`, err);
          return of(null);
        })
      );
    });

    forkJoin(peticiones).subscribe(() => {
      this.isEditing.set(false);
      this.cargarRutina(this.rutina().id.toString());
    });
  }

  // --- NUEVA FUNCIÓN: ELIMINAR RUTINA COMPLETA ---
  eliminarRutina(): void {
    if (confirm('¿Estás seguro de que quieres eliminar esta rutina? Esta acción no se puede deshacer.')) {
      this.loading.set(true);

      this.workoutService.delete(this.rutina().id).subscribe({
        next: () => {
          // Si va bien, volvemos a la pantalla principal de entrenamientos
          this.router.navigate(['/entrenamiento']);
        },
        error: (err) => {
          console.error('Error al eliminar la rutina', err);
          this.loading.set(false);
          alert('Hubo un error al eliminar la rutina.');
        }
      });
    }
  }
}