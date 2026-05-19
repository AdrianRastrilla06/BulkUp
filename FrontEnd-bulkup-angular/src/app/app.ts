import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Aside } from './shared/components/aside/aside';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Aside, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private authService = inject(AuthService);

  /** @description Señal que indica si hay un usuario logueado. */
  currentUser = this.authService.currentUser;
}
