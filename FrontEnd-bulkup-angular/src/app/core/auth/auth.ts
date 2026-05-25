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
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './auth.html',
  styleUrl: './auth.css',
})
export class Auth implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  mode = signal<'login' | 'register'>('login');
  loading = signal(false);
  errorMessage = signal('');
  showSuccess = signal(false);

  authForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    nombreUsuario: ['']
  });

  getError(field: string): string {
    const control = this.authForm.get(field);
    if (control?.touched && control.errors) {
      if (control.errors['required']) return 'Este campo es obligatorio';
      if (control.errors['email']) return 'Formato de email inválido';
      if (control.errors['minlength']) return 'Mínimo 6 caracteres';
    }
    return '';
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['mode'] === 'register') {
        this.toggleMode('register');
      }
    });
  }

  toggleMode(newMode: 'login' | 'register'): void {
    this.mode.set(newMode);
    this.errorMessage.set('');
    this.showSuccess.set(false);
    this.authForm.reset();

    const nombreControl = this.authForm.get('nombreUsuario');
    if (newMode === 'register') {
      nombreControl?.setValidators([Validators.required, Validators.minLength(3)]);
    } else {
      nombreControl?.clearValidators();
    }
    nombreControl?.updateValueAndValidity();
  }

onSubmit(): void {
    if (this.authForm.invalid) return;

    this.loading.set(true);
    this.errorMessage.set('');

    // limpieza de espacios
    const rawFormValue = this.authForm.value;
    const email = rawFormValue.email.trim();
    const password = rawFormValue.password;
    const nombreUsuario = rawFormValue.nombreUsuario;

    if (this.mode() === 'login') {
      this.authService.login(email, password).subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/inicio']);
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMessage.set(err.error?.error || 'Credenciales incorrectas');
        }
      });

    } else {
      const nuevoUsuario = {
        email,
        password,
        nombreUsuario,
        esAdmin: 0,
        fechaRegistro: new Date().toISOString()
      };

      this.authService.register(nuevoUsuario).subscribe({
        next: () => {
          this.loading.set(false);
          this.showSuccess.set(true);
          setTimeout(() => {
            this.showSuccess.set(false);
            this.toggleMode('login');
          }, 2000);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('Error al crear la cuenta.');
        }
      });
    }
  }
}