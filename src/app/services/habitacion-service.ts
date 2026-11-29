import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Habitacion } from '../models/habitacion';
import { HabitacionGrafico } from '../models/habitacion-grafico';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class HabitacionService {

   constructor(private http: HttpClient){}

   private readonly baseUrl = AppSettings.URL_ENDPOINT + '/habitacion';

   registrarHabitacion(habitacion: Habitacion): Observable<any> {
       return this.http.post<any>(this.baseUrl, habitacion);
   }

   consultaDinamica(vtipo: number, vestado: number): Observable<Habitacion[]> {
       const params = new HttpParams()
         .set('tipo', vtipo)
         .set('estado', vestado);
       return this.http.get<Habitacion[]>(this.baseUrl + '/consultaDinamica', { params });
   }

   // ===== Reporte gráfico =====

   cantidadPorTipo(): Observable<HabitacionGrafico[]> {
       return this.http.get<HabitacionGrafico[]>(this.baseUrl + '/grafico/tipo');
   }

   cantidadPorEstado(): Observable<HabitacionGrafico[]> {
       return this.http.get<HabitacionGrafico[]>(this.baseUrl + '/grafico/estado');
   }

   cantidadPorPiso(): Observable<HabitacionGrafico[]> {
       return this.http.get<HabitacionGrafico[]>(this.baseUrl + '/grafico/piso');
   }
}
