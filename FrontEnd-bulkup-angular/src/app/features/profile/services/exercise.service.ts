// features/profile/services/exercise.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ExerciseService {
    private http = inject(HttpClient);
    private apiUrl = 'http://127.0.0.1:8000/api/ejercicios?pagination=false';

    //lista de ejercicios
    getAll(): Observable<any[]> {
        return this.http.get<any>(this.apiUrl).pipe(
            map(res => res['hydra:member'] || res)
        );
    }
    //crear ejercicio
    create(ejercicio: any): Observable<any> {
        // API Platform espera un POST con el objeto en el cuerpo
        return this.http.post<any>(this.apiUrl, ejercicio);
    }
    // obtener por id
    getById(id: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }
    //actualizar ejercicio
    update(id: number, ejercicio: any): Observable<any> {
        // Verificamos que la URL sea la correcta para tu API
        return this.http.put<any>(`${this.apiUrl}/${id}`, ejercicio);
    }
    //borrar ejercicio
    delete(id: number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`);
    }
}