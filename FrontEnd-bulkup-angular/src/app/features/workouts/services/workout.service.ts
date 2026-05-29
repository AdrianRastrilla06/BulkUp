import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

/**
 * @description Servicio encargado de la gestión de rutinas y sus relaciones con ejercicios.
 * Se comunica con los endpoints de API Platform en Symfony.
 */
@Injectable({ providedIn: 'root' })
export class WorkoutService {
    private http = inject(HttpClient);

    private apiUrl = 'http://127.0.0.1:8000/api/rutinas';
    private relationUrl = 'http://127.0.0.1:8000/api/rutina_ejercicios';
    private sessionUrl = 'http://127.0.0.1:8000/api/sesiones';
    private resultsUrl = 'http://127.0.0.1:8000/api/resultados_ejercicios';
    private dashboardUrl = 'http://127.0.0.1:8000/api/dashboard/resumen';

    /**
     * @description Recupera el listado completo de rutinas desde la base de datos.
     * @returns {Observable<any[]>} Un observable con la colección de rutinas.
     */
    getAll(userIri?: string): Observable<any[]> {
        let url = this.apiUrl;
        if (userIri) {
            url += `?idCreador=${userIri}`;
        }

        return this.http.get<any>(url);
    }

    /**
     * @description Crea una nueva cabecera de rutina (título, descripción, creador).
     * @param {any} rutina Objeto con los datos de la rutina a crear.
     * @returns {Observable<any>} El objeto rutina creado con su ID e IRI generado por Symfony.
     */
    create(rutina: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, rutina);
    }

    /**
     * @description Crea la vinculación entre una rutina y un ejercicio en la tabla intermedia.
     * @param {any} relacion Objeto con orden, series, reps y los IRIs de rutina y ejercicio.
     * @returns {Observable<any>} Resultado de la creación del vínculo.
     */
    createRelation(relacion: any): Observable<any> {
        return this.http.post<any>(this.relationUrl, relacion);
    }

    /**
   * @description Obtiene los detalles de una rutina específica por su ID.
   */
    getById(id: string | number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }

    /**
   * @description Actualiza una relación rutina-ejercicio (como las repeticiones).
   */
    updateRelation(id: number, payload: any): Observable<any> {
        return this.http.patch<any>(`${this.relationUrl}/${id}`, payload, {
            headers: { 'Content-Type': 'application/merge-patch+json' }
        });
    }

    /**
   * @description Elimina un ejercicio de una rutina
   */
    deleteRelation(id: number): Observable<any> {
        return this.http.delete(`${this.relationUrl}/${id}`);
    }

    /**
     * @description Elimina una rutina completa por su ID.
     */
    delete(id: number | string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
    /**
         * @description Crea una nueva sesión de entrenamiento.
         */
    createSession(payload: any): Observable<any> {
        return this.http.post<any>(this.sessionUrl, payload);
    }

    /**
     * @description Guarda el resultado de una serie completada.
     */
    createExerciseResult(payload: any): Observable<any> {
        return this.http.post<any>(this.resultsUrl, payload);
    }

    /**
     * @description Obtiene los datos reales para la pantalla de inicio.
     */
    getDashboardResumen(idUsuario: number): Observable<any> {
        return this.http.get<any>(`${this.dashboardUrl}/${idUsuario}`);
    }
    /**
     * @description Busca la última sesión de un usuario para una rutina específica.
     */
    getLastSession(userId: string | number, rutinaId: string | number): Observable<any> {
        return this.http.get<any>(`${this.sessionUrl}?idUsuario=/api/usuarios/${userId}&idRutina=/api/rutinas/${rutinaId}&order[fecha]=desc&page=1`);
    }

    /**
     * @description Obtiene los resultados de los ejercicios de una sesión concreta.
     */
    getSessionResults(sesionIri: string): Observable<any> {
        return this.http.get<any>(`${this.resultsUrl}?idSesion=${sesionIri}`);
    }
}