import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-profile-info',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  templateUrl: './profile-info.html',
  styleUrl: './profile-info.css',
})
export class ProfileInfo implements OnInit {
  public authService = inject(AuthService);
  private http = inject(HttpClient);

  private apiBase = 'http://127.0.0.1:8000';

  // Estado del editor
  editando = signal(false);
  guardando = signal(false);
  editNombre = '';
  editBiografia = '';
  nuevaFotoFile: File | null = null;
  nuevaFotoPreview = signal<string | null>(null);

  // Stats reales del usuario
  stats = signal({
    sesiones: 0,
    rutinas: 0,
    diasUltimos30: 0,
    fechaRegistro: '—'
  });

  fotoUrl = computed(() => {
    if (this.nuevaFotoPreview()) return this.nuevaFotoPreview()!;
    const foto = this.authService.currentUser()?.fotoPerfil;
    if (foto) return foto.startsWith('http') ? foto : `${this.apiBase}${foto}`;
    const nombre = this.authService.currentUser()?.nombreUsuario || 'U';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=2563EB&color=fff`;
  });

  ngOnInit() {
    this.cargarStats();
  }

  private cargarStats() {
    const user = this.authService.currentUser();
    if (!user?.id) return;

    this.http.get<any>(`${this.apiBase}/api/sesiones?idUsuario=${user.id}`).subscribe({
      next: (res) => {
        const sesiones: any[] = Array.isArray(res)
          ? res
          : (res['hydra:member'] ?? []);

        const totalSesiones = sesiones.length;

        // dias entrenados en los últimos 30 días
        const hace30dias = new Date();
        hace30dias.setDate(hace30dias.getDate() - 30);

        const diasUnicos = new Set(
          sesiones
            .filter(s => s.fecha && new Date(s.fecha) >= hace30dias)
            .map(s => new Date(s.fecha).toDateString())
        );

        this.stats.update(s => ({
          ...s,
          sesiones: totalSesiones,
          diasUltimos30: diasUnicos.size
        }));
      }
    });

    this.http.get<any>(`${this.apiBase}/api/rutinas?idCreador=/api/usuarios/${user.id}`).subscribe({
      next: (res) => {
        const rutinas: any[] = Array.isArray(res)
          ? res
          : (res['hydra:member'] ?? []);

        this.stats.update(s => ({ ...s, rutinas: rutinas.length }));
      }
    });

    // Fecha de registro formateada
    if (user.fechaRegistro) {
      const fecha = new Date(user.fechaRegistro);
      const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
        'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      this.stats.update(s => ({
        ...s,
        fechaRegistro: `${meses[fecha.getMonth()]} ${fecha.getFullYear()}`
      }));
    }
  }

  abrirEditor() {
    const user = this.authService.currentUser();
    this.editNombre = user?.nombreUsuario ?? '';
    this.editBiografia = user?.biografia ?? '';
    this.nuevaFotoPreview.set(null);
    this.nuevaFotoFile = null;
    this.editando.set(true);
  }

  cancelarEdicion() {
    this.editando.set(false);
    this.nuevaFotoPreview.set(null);
    this.nuevaFotoFile = null;
  }

  onFotoSeleccionada(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.nuevaFotoFile = file;
    const reader = new FileReader();
    reader.onload = (e) => this.nuevaFotoPreview.set(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  guardarPerfil() {
    const user = this.authService.currentUser();
    if (!user?.id) return;

    this.guardando.set(true);

    if (this.nuevaFotoFile) {
      const formData = new FormData();
      formData.append('file', this.nuevaFotoFile);

      this.http.post<any>(`${this.apiBase}/api/upload`, formData).subscribe({
        next: (res) => this.actualizarDatosUsuario(user.id, res.url),
        error: () => this.actualizarDatosUsuario(user.id, null)
      });
    } else {
      this.actualizarDatosUsuario(user.id, null);
    }
  }

  private actualizarDatosUsuario(userId: number, nuevaFotoUrl: string | null) {
    const payload: any = {
      nombreUsuario: this.editNombre,
      biografia: this.editBiografia,
    };
    if (nuevaFotoUrl) payload.fotoPerfil = nuevaFotoUrl;

    this.http.patch<any>(
      `${this.apiBase}/api/usuarios/${userId}`,
      payload,
      { headers: { 'Content-Type': 'application/merge-patch+json' } }
    ).subscribe({
      next: () => {
        const currentUser = this.authService.currentUser();
        const merged = {
          ...currentUser,
          nombreUsuario: this.editNombre,
          biografia: this.editBiografia,
          ...(nuevaFotoUrl ? { fotoPerfil: nuevaFotoUrl } : {})
        };
        localStorage.setItem('app_user', JSON.stringify(merged));
        this.authService.currentUser.set(merged);

        this.guardando.set(false);
        this.editando.set(false);
        this.nuevaFotoFile = null;
        this.nuevaFotoPreview.set(null);

        // recarga las stats
        this.cargarStats();
      },
      error: () => this.guardando.set(false)
    });
  }
}