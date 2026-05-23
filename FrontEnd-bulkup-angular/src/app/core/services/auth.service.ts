import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

/**
 * @description Servicio encargado de la autenticación lógica (sin JWT).
 * Gestiona el login, registro y el estado del usuario en localStorage.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);

    private loginUrl = 'http://127.0.0.1:8000/api/login_simple';
    private registerUrl = 'http://127.0.0.1:8000/api/usuarios';

    /**
     * @description Señal reactiva que contiene los datos del usuario logueado.
     * El aside se suscribirá a esta señal para actualizarse en tiempo real.
     */
    currentUser = signal<any>(null);

    constructor() {
        this.checkInitialAuth();
    }

    private checkInitialAuth(): void {
        const storedUser = localStorage.getItem('app_user');
        if (storedUser) {
            this.currentUser.set(JSON.parse(storedUser));
        }
    }

    /**
     * @description Envía las credenciales al backend para iniciar sesión.
     */
    login(email: string, password: string): Observable<any> {
        return this.http.post<any>(this.loginUrl, { email, password }).pipe(
            tap(res => {
                if (res.status === 'ok' && res.usuario) {
                    localStorage.setItem('app_user', JSON.stringify(res.usuario));
                    this.currentUser.set(res.usuario);
                }
            })
        );
    }

    /**
     * @description Registra un nuevo usuario en la base de datos.
     */
    register(usuario: any): Observable<any> {
        return this.http.post<any>(this.registerUrl, usuario);
    }

    /**
     * @description Cierra la sesión borrando los datos y redirigiendo al login.
     */
    logout(): void {
        localStorage.removeItem('app_user');
        this.currentUser.set(null);
        this.router.navigate(['/login']);
    }
}