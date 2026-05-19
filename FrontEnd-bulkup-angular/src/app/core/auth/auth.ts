import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * @description Componente dinámico que gestiona el acceso y registro de usuarios.
 */
@Component({
  selector: 'app-auth',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './auth.html',
  styleUrl: './auth.css',
})

export class Auth implements OnInit{

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  /** @description Define si mostramos el formulario de 'login' o 'register'. */
  mode = signal<'login' | 'register'>('login');
  loading = signal(false);
  errorMessage = signal('');

  authForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    nombreUsuario: [''] // Solo requerido en registro
  });

  ngOnInit(): void {
    // Lee los parametros de la url para abrir registro o no
    this.route.queryParams.subscribe(params => {
      if (params['mode'] === 'register') {
        this.toggleMode('register');
      }
    });
  }

  /**
   * @description Cambia entre el modo Login y Registro y ajusta las validaciones.
   */
  toggleMode(newMode: 'login' | 'register'): void {
    this.mode.set(newMode);
    this.errorMessage.set('');

    const nombreControl = this.authForm.get('nombreUsuario');
    if (newMode === 'register') {
      nombreControl?.setValidators([Validators.required, Validators.minLength(3)]);
    } else {
      nombreControl?.clearValidators();
    }
    nombreControl?.updateValueAndValidity();
  }

  /**
   * @description Procesa el envío del formulario según el modo activo.
   */
  onSubmit(): void {
    if (this.authForm.invalid) return;

    this.loading.set(true);
    const { email, password, nombreUsuario } = this.authForm.value;

    if (this.mode() === 'login') {
      this.authService.login(email, password).subscribe({
        next: () => this.router.navigate(['/inicio']),
        error: () => {
          this.errorMessage.set('Credenciales incorrectas');
          this.loading.set(false);
        }
      });
    } else {
      this.authService.register({ email, password, nombreUsuario }).subscribe({
        next: () => {
          alert('¡Cuenta creada! Ahora inicia sesión.');
          this.toggleMode('login');
          this.loading.set(false);
        },
        error: () => {
          this.errorMessage.set('Error al registrar. El email podría estar en uso.');
          this.loading.set(false);
        }
      });
    }
  }
}