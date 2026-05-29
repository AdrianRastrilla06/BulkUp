import { Component, computed, inject, signal } from '@angular/core';
import { UiCard } from '../../../../shared/components/ui-card/ui-card';
import { CommonModule } from '@angular/common';
import { ExerciseService } from '../../services/exercise.service';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-exercise-list',
  imports: [UiCard, CommonModule, RouterLink, FormsModule],
  templateUrl: './exercise-list.html',
  styleUrl: './exercise-list.css',
})
export class ExerciseList {
  private exService = inject(ExerciseService);
  public authService = inject(AuthService);
  ejercicios = signal<any[]>([]);
  //buscador
  searchQuery = signal('');

  ejerciciosFiltrados = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return this.ejercicios();

    return this.ejercicios().filter(ej =>
      ej.nombre?.toLowerCase().includes(query) ||
      ej.musculoPrincipal?.toLowerCase().includes(query)
    );
  });

  ngOnInit() {
    this.exService.getAll().subscribe(data => this.ejercicios.set(data));
  }

  borrarEjercicio(id: number) {
  const confirmar = confirm('¿Seguro que quieres eliminar este ejercicio? Esta acción no se puede deshacer.');

  if (confirmar) {
    this.exService.delete(id).subscribe({
      next: () => {
        // actualiza el signal filtrando el ejercicio borrado
        this.ejercicios.update(actuales => actuales.filter(e => e.id !== id));
      },
    });
  }
}
}
