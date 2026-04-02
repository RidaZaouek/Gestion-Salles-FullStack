import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation, ReservationRequest } from '../../shared/models/reservation.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private apiUrl = `${environment.apiUrl}/reservations`;

  constructor(private http: HttpClient) {}

  create(req: ReservationRequest): Observable<Reservation> { return this.http.post<Reservation>(this.apiUrl, req); }
  getMesReservations(): Observable<Reservation[]> { return this.http.get<Reservation[]>(`${this.apiUrl}/mes-reservations`); }
  annuler(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}/annuler`); }
  getAll(): Observable<Reservation[]> { return this.http.get<Reservation[]>(this.apiUrl); }

  updateStatut(id: number, statut: string): Observable<Reservation> {
    const params = new HttpParams().set('statut', statut);
    return this.http.put<Reservation>(`${this.apiUrl}/${id}/statut`, null, { params });
  }

  getReservationsBySalle(salleId: number): Observable<Reservation[]> {
    const params = new HttpParams().set('salleId', salleId.toString());
    return this.http.get<Reservation[]>(this.apiUrl, { params });
  }
}
