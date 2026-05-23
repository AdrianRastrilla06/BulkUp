import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WorkoutService } from '../../services/workout.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-workout-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './workout-list.html',
  styleUrl: './workout-list.css',
})
export class WorkoutList implements OnInit {
  private workoutService = inject(WorkoutService);
  private authService = inject(AuthService);

  rutinas = signal<any[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    const userIri = this.authService.currentUser()?.iri;

    if (!userIri) {
      console.warn('No hay usuario logueado, no se pueden cargar rutinas.');
      this.loading.set(false);
      return;
    }

    this.workoutService.getAll(userIri).subscribe({
      next: (data) => {
        const response: any = data;
        const listado = response['hydra:member'] ? response['hydra:member'] : response;
        this.rutinas.set(listado);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}