import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './user-list.html'
})
export class UserList implements OnInit {
  private http = inject(HttpClient);
  public authService = inject(AuthService);

  usuarios = signal<any[]>([]);
  loading = signal(true);
  usuarioAEliminar = signal<any | null>(null);
  loadingEliminar = signal(false);

  //buscador usuarios
  searchQuery = signal('');
  usuariosFiltrados = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return this.usuarios();

    return this.usuarios().filter(u =>
      u.email?.toLowerCase().includes(query) ||
      u.nombreUsuario?.toLowerCase().includes(query)
    );
  });

  ngOnInit() {
    this.http.get<any>('http://127.0.0.1:8000/api/usuarios').subscribe({
      next: (data) => {
        this.usuarios.set(data['hydra:member'] || data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  cambiarRango(usuario: any) {
    const nuevoEstado = usuario.esAdmin === 1 ? 0 : 1;

    this.http.patch(`http://127.0.0.1:8000/api/usuarios/${usuario.id}`,
      { esAdmin: nuevoEstado },
      { headers: { 'Content-Type': 'application/merge-patch+json' } }
    ).subscribe(() => {
      this.usuarios.update(list =>
        list.map(u => u.id === usuario.id ? { ...u, esAdmin: nuevoEstado } : u)
      );
    });
  }

  confirmarEliminar(usuario: any) {
    this.usuarioAEliminar.set(usuario);
  }

  cancelarEliminar() {
    this.usuarioAEliminar.set(null);
  }

  eliminarUsuario() {
    const usuario = this.usuarioAEliminar();
    if (!usuario) return;

    this.loadingEliminar.set(true);

    this.http.delete(`http://127.0.0.1:8000/api/usuarios/${usuario.id}`).subscribe({
      next: () => {
        this.usuarios.update(list => list.filter(u => u.id !== usuario.id));
        this.usuarioAEliminar.set(null);
        this.loadingEliminar.set(false);
      },
      error: () => {
        this.loadingEliminar.set(false);
      }
    });
  }
}