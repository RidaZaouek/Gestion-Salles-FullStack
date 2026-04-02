import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReservationService } from '../../../core/services/reservation.service';
import { Reservation } from '../../../shared/models/reservation.model';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent],
  template: `
    <div class="page">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Mes réservations</h1>
            <p class="section-subtitle">Gérez vos réservations de salles</p>
          </div>
          <a routerLink="/salles" class="btn btn-primary"><i class="fas fa-plus"></i> Nouvelle réservation</a>
        </div>
        <div class="loading-container" *ngIf="loading"><div class="spinner"></div></div>
        <div class="empty-state" *ngIf="!loading && reservations.length === 0">
          <i class="fas fa-calendar-times"></i>
          <h3>Aucune réservation</h3>
          <p>Vous n'avez pas encore effectué de réservation</p>
          <a routerLink="/salles" class="btn btn-primary" style="margin-top:1rem">Réserver une salle</a>
        </div>
        <div class="reservations-list" *ngIf="!loading && reservations.length > 0">
          <div class="reservation-card card" *ngFor="let r of paginated">
            <div class="card-body">
              <div class="res-header">
                <div>
                  <h3>{{ r.salleNom }}</h3>
                  <p class="res-loc"><i class="fas fa-map-marker-alt"></i> {{ r.salleLocalisation }}</p>
                </div>
                <span class="badge" [ngClass]="statusClass(r.statut)">{{ statusLabel(r.statut) }}</span>
              </div>
              <div class="res-dates">
                <div class="date-block">
                  <span class="date-label"><i class="fas fa-sign-in-alt"></i> Début</span>
                  <span class="date-val">{{ r.dateDebut | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <div class="date-sep"><i class="fas fa-arrow-right"></i></div>
                <div class="date-block">
                  <span class="date-label"><i class="fas fa-sign-out-alt"></i> Fin</span>
                  <span class="date-val">{{ r.dateFin | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
              </div>
              <p class="res-motif" *ngIf="r.motif"><i class="fas fa-comment"></i> {{ r.motif }}</p>
              <div class="res-actions">
                <span class="res-created">Créée le {{ r.createdAt | date:'dd/MM/yyyy' }}</span>
                <button class="btn btn-danger btn-sm" *ngIf="r.statut === 'EN_ATTENTE' || r.statut === 'CONFIRMEE'"
                  (click)="annuler(r.id)" [disabled]="cancelling === r.id">
                  <i class="fas fa-times"></i> Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <app-pagination *ngIf="!loading && reservations.length > pageSize" 
          [totalItems]="reservations.length" 
          [pageSize]="pageSize" 
          [currentPage]="currentPage" 
          (pageChange)="currentPage = $event; updatePagination()">
        </app-pagination>
      </div>
    </div>
  `,
  styles: [`
    .reservations-list { display: flex; flex-direction: column; gap: 1rem; }
    .reservation-card { transition: box-shadow .2s; }
    .res-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
    .res-header h3 { font-size: 1.1rem; font-weight: 700; margin-bottom: .2rem; }
    .res-loc { font-size: .85rem; color: #64748b; display: flex; align-items: center; gap: .4rem; }
    .res-dates { display: flex; align-items: center; gap: 1rem; background: #f8fafc; padding: .85rem 1rem; border-radius: 8px; margin-bottom: .85rem; }
    .date-block { display: flex; flex-direction: column; gap: .2rem; }
    .date-label { font-size: .75rem; color: #94a3b8; display: flex; align-items: center; gap: .3rem; }
    .date-val { font-size: .9rem; font-weight: 600; color: #1e293b; }
    .date-sep { color: #94a3b8; flex: 1; text-align: center; }
    .res-motif { font-size: .88rem; color: #64748b; margin-bottom: .75rem; display: flex; align-items: center; gap: .5rem; }
    .res-actions { display: flex; align-items: center; justify-content: space-between; }
    .res-created { font-size: .8rem; color: #94a3b8; }
  `]
})
export class MyReservationsComponent implements OnInit {
  reservations: Reservation[] = [];
  paginated: Reservation[] = [];
  loading = true;
  cancelling: number | null = null;
  currentPage = 1;
  pageSize = 5;

  constructor(private reservationService: ReservationService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.reservationService.getMesReservations().subscribe({
      next: data => { 
        this.reservations = data.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); 
        this.updatePagination();
        this.loading = false; 
      },
      error: () => this.loading = false
    });
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginated = this.reservations.slice(start, end);
  }

  annuler(id: number) {
    if (!confirm('Confirmer l\'annulation ?')) return;
    this.cancelling = id;
    this.reservationService.annuler(id).subscribe({
      next: () => { this.cancelling = null; this.load(); },
      error: () => this.cancelling = null
    });
  }

  statusClass(s: string) {
    return { 'badge-warning': s === 'EN_ATTENTE', 'badge-success': s === 'CONFIRMEE', 'badge-danger': s === 'ANNULEE', 'badge-secondary': s === 'TERMINEE' };
  }
  statusLabel(s: string) {
    return { EN_ATTENTE: 'En attente', CONFIRMEE: 'Confirmée', ANNULEE: 'Annulée', TERMINEE: 'Terminée' }[s] || s;
  }
}
