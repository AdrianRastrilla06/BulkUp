import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiCard } from '../../../../shared/components/ui-card/ui-card';
import { WorkoutService } from '../../services/workout.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-workout-list',
  imports: [CommonModule, RouterLink, UiCard],
  templateUrl: './workout-list.html',
  styleUrl: './workout-list.css',
})
export class WorkoutList implements OnInit {
  private workoutService = inject(WorkoutService);
  private authService = inject(AuthService);
  rutinas = signal<any[]>([]);

  ngOnInit(): void {

    const userIri = this.authService.currentUser()?.iri;

    if (!userIri) {
      console.warn('No hay usuario logueado, no se pueden cargar rutinas.');
      return;
    }

    // Pedimos las rutinas del id logeado
this.workoutService.getAll(userIri).subscribe(data => {
      // ---------------------------------------------------------
      // CAMBIO AQUÍ: Forzamos a TypeScript a tratar 'data' como
      // un objeto genérico (any) en lugar de un Array estricto.
      const response: any = data;
      const listado = response['hydra:member'] ? response['hydra:member'] : response;
      // ---------------------------------------------------------

      this.rutinas.set(listado);
    });
  }
}
