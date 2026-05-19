import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-aside',
  imports: [RouterModule],
  templateUrl: './aside.html',
  styleUrl: './aside.css',
})
export class Aside {

  private authService = inject(AuthService);

  currentUser = this.authService.currentUser;

  /**
   * @description Ejecuta el cierre de sesión real
   */
  logout(event: Event): void {
    event.preventDefault();
    this.authService.logout(); // llama al logout
  }
}
