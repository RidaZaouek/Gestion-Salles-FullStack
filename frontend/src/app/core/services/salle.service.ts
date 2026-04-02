import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, of, tap } from 'rxjs';
import { Salle, SalleRequest } from '../../shared/models/salle.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SalleService {
  private apiUrl = `${environment.apiUrl}/salles`;
  private sallesCache = new BehaviorSubject<Salle[] | null>(null);

  constructor(private http: HttpClient) {}

  getAll(forceRefresh = false): Observable<Salle[]> { 
    if (!forceRefresh && this.sallesCache.value) {
      return of(this.sallesCache.value);
    }
    return this.http.get<Salle[]>(this.apiUrl).pipe(
      tap(salles => this.sallesCache.next(salles))
    );
  }
  getDisponibles(): Observable<Salle[]> { return this.http.get<Salle[]>(`${this.apiUrl}/disponibles`); }
  getById(id: number): Observable<Salle> { return this.http.get<Salle>(`${this.apiUrl}/${id}`); }

  getDisponiblesBetween(debut: string, fin: string): Observable<Salle[]> {
    const params = new HttpParams().set('debut', debut).set('fin', fin);
    return this.http.get<Salle[]>(`${this.apiUrl}/disponibles/creneaux`, { params });
  }

  create(req: SalleRequest): Observable<Salle> { 
    return this.http.post<Salle>(this.apiUrl, req).pipe(tap(() => this.sallesCache.next(null))); 
  }
  
  update(id: number, req: SalleRequest): Observable<Salle> { 
    return this.http.put<Salle>(`${this.apiUrl}/${id}`, req).pipe(tap(() => this.sallesCache.next(null))); 
  }
  
  delete(id: number): Observable<void> { 
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(tap(() => this.sallesCache.next(null))); 
  }
}
