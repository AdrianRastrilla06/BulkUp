import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ExerciseService } from '../../services/exercise.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-exercise-edit',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './exercise-edit.html',
  styleUrl: './exercise-edit.css',
})
export class ExerciseEditComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private exService = inject(ExerciseService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  exerciseId!: number;
  exerciseForm: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: ['', [Validators.required]],
    musculoPrincipal: ['', Validators.required],
    equipamiento: ['', Validators.required],
    foto: ['https://via.placeholder.com/150'], //foto placeholder
    urlVideo: [''] //puede ir vcio
  });
  ngOnInit() {
    // 1. Pillamos el ID de la URL
    this.exerciseId = Number(this.route.snapshot.paramMap.get('id'));

    // 2. Cargamos los datos actuales de Symfony
    this.exService.getById(this.exerciseId).subscribe(datos => {
      this.exerciseForm.patchValue(datos); // Rellena el formulario automáticamente
    });
  }

  onSubmit() {
    if (this.exerciseForm.valid) {
      this.exService.update(this.exerciseId, this.exerciseForm.value).subscribe({
        next: (response) => {
          this.router.navigate(['/perfil/ejercicios']);
        },
        error: (err) => {
          alert('Error al guardar');
        }
      });
    } else {
      console.warn('El formulario no es válido:', this.exerciseForm.errors);
      // Esto te dirá si falta algún campo obligatorio por rellenar
    }
  }
}
