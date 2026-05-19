import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ExerciseService } from '../../services/exercise.service';

@Component({
  selector: 'app-exercise-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create-exercise.html'
})
export class ExerciseCreateComponent {
  private fb = inject(FormBuilder);
  private exService = inject(ExerciseService);
  private router = inject(Router);

  // Definimos los campos del formulario
  exerciseForm: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: ['', [Validators.required]],
    musculoPrincipal: ['', Validators.required],
    equipamiento: ['', Validators.required],
    foto: ['https://via.placeholder.com/150'], //foto placeholder
    urlVideo: [''] //puede ir vcio
  });

  onSubmit() {
    if (this.exerciseForm.valid) {
      this.exService.create(this.exerciseForm.value).subscribe({
        next: () => this.router.navigate(['/perfil/ejercicios']),
        error: (err) => console.error('Error:', err)
      });
    }
  }
}