import { Component, inject, signal } from '@angular/core';
import { UiCard } from '../../../../shared/components/ui-card/ui-card';
import { CommonModule } from '@angular/common';
import { ExerciseService } from '../../services/exercise.service';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-exercise-list',
  imports: [UiCard, CommonModule, RouterLink],
  templateUrl: './exercise-list.html',
  styleUrl: './exercise-list.css',
})
export class ExerciseList {
  private exService = inject(ExerciseService);
  public authService = inject(AuthService);
  ejercicios = signal<any[]>([]);

  ngOnInit() {
    this.exService.getAll().subscribe(data => this.ejercicios.set(data));
  }

  borrarEjercicio(id: number) {
  const confirmar = confirm('¿Seguro que quieres eliminar este ejercicio? Esta acción no se puede deshacer.');

  if (confirmar) {
    this.exService.delete(id).subscribe({
      next: () => {
        // Actualizamos el signal filtrando el ejercicio borrado
        this.ejercicios.update(actuales => actuales.filter(e => e.id !== id));
      },
      error: (err) => console.error('Error al borrar:', err)
    });
  }
}
}
