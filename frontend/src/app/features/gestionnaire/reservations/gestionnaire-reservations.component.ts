import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReservationService } from '../../../core/services/reservation.service';
import { Reservation } from '../../../shared/models/reservation.model';
import { NotificationService } from '../../../core/services/notification.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-gestionnaire-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, PaginationComponent],
  template: `
    <div class="page">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Toutes les réservations</h1>
            <p class="section-subtitle">Gérez et modérez les demandes de réservation des utilisateurs</p>
          </div>
        </div>

        <div class="filters-card card" style="margin-bottom: 2rem; padding: 1.5rem;">
          <div class="row-2">
            <div class="form-group mb-0">
              <label><i class="fas fa-search"></i> Recherche</label>
              <input type="text" class="form-control" placeholder="Nom utilisateur ou salle..." [(ngModel)]="searchTerm" (ngModelChange)="applyFilters()">
            </div>
            <div class="form-group mb-0">
              <label><i class="fas fa-filter"></i> Filtrer par statut</label>
              <select class="form-control" [(ngModel)]="statusFilter" (ngModelChange)="applyFilters()">
                <option value="">Tous les statuts</option>
                <option value="EN_ATTENTE">En attente</option>
                <option value="CONFIRMEE">Confirmée</option>
                <option value="ANNULEE">Annulée</option>
                <option value="TERMINEE">Terminée</option>
              </select>
            </div>
          </div>
        </div>

        <div class="loading-container" *ngIf="loading"><div class="spinner"></div></div>
        
        <div class="table-container card" *ngIf="!loading && filteredReservations.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th><i class="fas fa-user"></i> Utilisateur</th>
                <th><i class="fas fa-door-open"></i> Salle</th>
                <th><i class="fas fa-calendar"></i> Début</th>
                <th><i class="fas fa-calendar-check"></i> Fin</th>
                <th><i class="fas fa-info-circle"></i> Motif</th>
                <th>Statut</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let res of paginated">
                <td class="font-medium text-dark">{{ res.userNom }}</td>
                <td class="font-medium">{{ res.salleNom }}</td>
                <td>{{ res.dateDebut | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>{{ res.dateFin | date:'dd/MM/yyyy HH:mm' }}</td>
                <td class="text-muted">{{ res.motif | slice:0:30 }}{{ (res.motif?.length || 0) > 30 ? '...' : '' }}</td>
                <td>
                  <span class="badge" 
                    [class.badge-warning]="res.statut === 'EN_ATTENTE'"
                    [class.badge-success]="res.statut === 'CONFIRMEE'"
                    [class.badge-danger]="res.statut === 'ANNULEE'"
                    [class.badge-secondary]="res.statut === 'TERMINEE'">
                    {{ res.statut }}
                  </span>
                </td>
                <td class="actions-cell text-right">
                  <div class="action-buttons">
                    <button class="btn btn-success btn-sm" *ngIf="res.statut === 'EN_ATTENTE'" (click)="updateStatus(res, 'CONFIRMEE')" title="Confirmer">
                      <i class="fas fa-check"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" *ngIf="res.statut === 'EN_ATTENTE' || res.statut === 'CONFIRMEE'" (click)="updateStatus(res, 'ANNULEE')" title="Refuser/Annuler">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <app-pagination *ngIf="!loading && filteredReservations.length > pageSize" 
          [totalItems]="filteredReservations.length" 
          [pageSize]="pageSize" 
          [currentPage]="currentPage" 
          (pageChange)="currentPage = $event; updatePagination()" style="padding-top: 1rem">
        </app-pagination>

        <div class="empty-state" *ngIf="!loading && filteredReservations.length === 0">
          <i class="fas fa-calendar-times"></i>
          <h3>Aucune réservation</h3>
          <p>Aucune réservation ne correspond à vos critères.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .mb-0 { margin-bottom: 0; }
    .table-container { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 1rem 1.25rem; text-align: left; border-bottom: 1px solid #f1f5f9; }
    .data-table th { background: #f8fafc; font-weight: 600; color: #475569; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .data-table td { font-size: 0.95rem; vertical-align: middle; }
    .data-table tbody tr:last-child td { border-bottom: none; }
    .data-table tbody tr:hover { background: #f8fafc; }
    .font-medium { font-weight: 500; }
    .text-dark { color: #0f172a; }
    .text-muted { color: #64748b; font-size: 0.9rem; }
    .text-right { text-align: right !important; }
    .actions-cell { width: 100px; }
    .action-buttons { display: flex; justify-content: flex-end; gap: 0.5rem; }
    .action-buttons .btn { padding: 0.4rem 0.6rem; }
  `]
})
export class GestionnaireReservationsComponent implements OnInit {
  reservations: Reservation[] = [];
  filteredReservations: Reservation[] = [];
  paginated: Reservation[] = [];
  
  loading = true;
  searchTerm = '';
  statusFilter = '';
  
  currentPage = 1;
  pageSize = 10;

  constructor(
    private reservationService: ReservationService,
    private notify: NotificationService
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.reservationService.getAll().subscribe({
      next: (data) => {
        this.reservations = data.sort((a,b) => new Date(b.dateDebut).getTime() - new Date(a.dateDebut).getTime());
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.notify.toast('Erreur lors du chargement des réservations', 'error');
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.filteredReservations = this.reservations.filter(res => {
      const matchStatus = this.statusFilter ? res.statut === this.statusFilter : true;
      const search = this.searchTerm.toLowerCase();
      const matchSearch = search ? 
        (res.salleNom?.toLowerCase().includes(search) || 
         res.userNom?.toLowerCase().includes(search) || 
         res.motif?.toLowerCase().includes(search)) 
        : true;
      return matchStatus && matchSearch;
    });
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginated = this.filteredReservations.slice(start, end);
  }

  updateStatus(res: Reservation, newStatus: string) {
    const actionName = newStatus === 'CONFIRMEE' ? 'confirmer' : 'annuler/refuser';
    this.notify.confirm(
      `Voulez-vous vraiment ${actionName} la réservation de ${res.userNom} pour la salle ${res.salleNom} ?`,
      () => {
        this.reservationService.updateStatut(res.id, newStatus).subscribe({
          next: () => {
            this.notify.toast(`Réservation ${newStatus.toLowerCase()} avec succès`, 'success');
            this.load();
          },
          error: (err) => this.notify.toast(err.error?.error || "Une erreur est survenue", 'error')
        });
      }
    );
  }
}
