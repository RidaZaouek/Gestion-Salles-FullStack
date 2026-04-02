import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../../shared/models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private apiUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> { return this.http.get<User[]>(`${this.apiUrl}/users`); }
  deleteUser(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/users/${id}`); }
  toggleUser(id: number): Observable<User> { return this.http.put<User>(`${this.apiUrl}/users/${id}/toggle`, null); }
  changeRole(id: number, role: string): Observable<User> { return this.http.put<User>(`${this.apiUrl}/users/${id}/role`, { role }); }
}
