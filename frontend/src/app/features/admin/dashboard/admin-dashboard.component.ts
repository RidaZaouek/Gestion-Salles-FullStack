import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SalleService } from '../../../core/services/salle.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { AdminService } from '../../../core/services/admin.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Reservation } from '../../../shared/models/reservation.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Tableau de bord</h1>
            <p class="section-subtitle">Vue d'ensemble de la plateforme</p>
          </div>
        </div>
        <div class="stats-grid" *ngIf="!loading">
          <div class="stat-card card">
            <div class="stat-icon blue"><i class="fas fa-building"></i></div>
            <div class="stat-info"><span class="stat-val">{{ stats.totalSalles }}</span><span class="stat-label">Salles totales</span></div>
          </div>
          <div class="stat-card card">
            <div class="stat-icon green"><i class="fas fa-check-circle"></i></div>
            <div class="stat-info"><span class="stat-val">{{ stats.sallesDisponibles }}</span><span class="stat-label">Salles disponibles</span></div>
          </div>
          <div class="stat-card card">
            <div class="stat-icon orange"><i class="fas fa-calendar-alt"></i></div>
            <div class="stat-info"><span class="stat-val">{{ stats.totalReservations }}</span><span class="stat-label">Réservations</span></div>
          </div>
          <div class="stat-card card">
            <div class="stat-icon purple"><i class="fas fa-users"></i></div>
            <div class="stat-info"><span class="stat-val">{{ stats.totalUsers }}</span><span class="stat-label">Utilisateurs</span></div>
          </div>
        </div>

        <div class="admin-links">
          <a routerLink="/admin/salles" class="admin-link-card card">
            <i class="fas fa-building"></i>
            <h3>Gérer les salles</h3>
            <p>Ajouter, modifier ou supprimer des salles</p>
          </a>
          <a routerLink="/admin/users" class="admin-link-card card">
            <i class="fas fa-users"></i>
            <h3>Gérer les utilisateurs</h3>
            <p>Consulter et gérer les comptes</p>
          </a>
        </div>

        <div class="dashboard-bottom" *ngIf="!loading">
          <div class="card chart-card">
            <div class="card-header"><h3><i class="fas fa-chart-bar"></i> Répartition des statuts</h3></div>
            <div class="card-body">
              <div class="chart-container">
                 <div class="chart-bar-wrap">
                    <div class="chart-label">En attente ({{ resDistribution['EN_ATTENTE'] }})</div>
                    <div class="chart-track"><div class="chart-fill bg-warning" [style.width.%]="getPercent(resDistribution['EN_ATTENTE'])"></div></div>
                 </div>
                 <div class="chart-bar-wrap">
                    <div class="chart-label">Confirmées ({{ resDistribution['CONFIRMEE'] }})</div>
                    <div class="chart-track"><div class="chart-fill bg-success" [style.width.%]="getPercent(resDistribution['CONFIRMEE'])"></div></div>
                 </div>
                 <div class="chart-bar-wrap">
                    <div class="chart-label">Annulées ({{ resDistribution['ANNULEE'] }})</div>
                    <div class="chart-track"><div class="chart-fill bg-danger" [style.width.%]="getPercent(resDistribution['ANNULEE'])"></div></div>
                 </div>
                 <div class="chart-bar-wrap">
                    <div class="chart-label">Terminées ({{ resDistribution['TERMINEE'] }})</div>
                    <div class="chart-track"><div class="chart-fill bg-secondary" [style.width.%]="getPercent(resDistribution['TERMINEE'])"></div></div>
                 </div>
              </div>
            </div>
          </div>

          <div class="card recent-res">
            <div class="card-header"><h3><i class="fas fa-clock"></i> Réservations récentes</h3></div>
            <div class="card-body" style="padding: 0 1.5rem 1.5rem 1.5rem;">
              <div *ngFor="let r of recentReservations.slice(0,5)" class="res-row">
                <div class="res-info">
                  <strong>{{ r.userNom }}</strong> dans {{ r.salleNom }}
                </div>
                <div class="res-actions-dash">
                  <span class="badge" [ngClass]="statusClass(r.statut)">{{ statusLabel(r.statut) }}</span>
                  <button class="btn btn-sm btn-success icon-only" title="Confirmer" *ngIf="r.statut === 'EN_ATTENTE'" (click)="updateStatut(r, 'CONFIRMEE')"><i class="fas fa-check"></i></button>
                  <button class="btn btn-sm btn-danger icon-only" title="Annuler" *ngIf="r.statut === 'EN_ATTENTE' || r.statut === 'CONFIRMEE'" (click)="updateStatut(r, 'ANNULEE')"><i class="fas fa-times"></i></button>
                </div>
              </div>
              <p *ngIf="recentReservations.length === 0" class="text-muted" style="margin-top: 1rem;">Aucune réservation</p>
            </div>
          </div>
        </div>

        <div class="loading-container" *ngIf="loading"><div class="spinner"></div></div>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin-bottom: 2rem; }
    .stat-card { display: flex; align-items: center; gap: 1rem; padding: 1.5rem; }
    .stat-icon { width: 52px; height: 52px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; flex-shrink: 0; }
    .stat-icon.blue { background: #dbeafe; color: #2563eb; }
    .stat-icon.green { background: #dcfce7; color: #16a34a; }
    .stat-icon.orange { background: #fef9c3; color: #ca8a04; }
    .stat-icon.purple { background: #f3e8ff; color: #9333ea; }
    .stat-val { font-size: 2rem; font-weight: 800; color: #1e293b; display: block; }
    .stat-label { font-size: .85rem; color: #64748b; }
    .admin-links { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem; }
    .admin-link-card { padding: 2rem; text-decoration: none; color: inherit; transition: transform .2s, box-shadow .2s; cursor: pointer; }
    .admin-link-card:hover { transform: translateY(-3px); box-shadow: 0 8px 20px rgba(0,0,0,.1); }
    .admin-link-card > i { font-size: 2.5rem; color: #3b82f6; margin-bottom: 1rem; display: block; }
    .admin-link-card h3 { font-size: 1.1rem; font-weight: 700; margin-bottom: .5rem; }
    .admin-link-card p { color: #64748b; font-size: .9rem; }
    
    .dashboard-bottom { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .card-header h3 { font-size: 1.1rem; font-weight: 700; display: flex; align-items: center; gap: .5rem; color: #1e293b; margin: 0; }
    .chart-container { display: flex; flex-direction: column; gap: 1rem; }
    .chart-bar-wrap { display: flex; flex-direction: column; gap: .4rem; }
    .chart-label { font-size: .85rem; font-weight: 600; color: #475569; }
    .chart-track { height: 12px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
    .chart-fill { height: 100%; border-radius: 999px; transition: width 1s ease-out; }
    .bg-warning { background: #f59e0b; }
    .bg-success { background: #10b981; }
    .bg-danger { background: #ef4444; }
    .bg-secondary { background: #94a3b8; }
    
    .res-row { display: flex; align-items: center; justify-content: space-between; gap: .75rem; padding: 1rem 0; border-bottom: 1px solid #f1f5f9; }
    .res-row:last-child { border-bottom: none; padding-bottom: 0; }
    .res-info { flex: 1; color: #64748b; font-size: .88rem; }
    .res-info strong { color: #1e293b; font-weight: 600; }
    .res-actions-dash { display: flex; align-items: center; gap: .5rem; }
    .icon-only { padding: .3rem .5rem; font-size: .75rem; cursor: pointer; }

    @media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2,1fr); } .dashboard-bottom { grid-template-columns: 1fr; } }
    @media (max-width: 768px) { .stats-grid { grid-template-columns: 1fr 1fr; } .admin-links { grid-template-columns: 1fr; } }
  `]
})
export class AdminDashboardComponent implements OnInit {
  stats = { totalSalles: 0, sallesDisponibles: 0, totalReservations: 0, totalUsers: 0 };
  recentReservations: Reservation[] = [];
  resDistribution: Record<string, number> = { EN_ATTENTE: 0, CONFIRMEE: 0, ANNULEE: 0, TERMINEE: 0 };
  loading = true;

  constructor(
    private salleService: SalleService, 
    private resService: ReservationService, 
    private adminService: AdminService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    forkJoin({ salles: this.salleService.getAll(), reservations: this.resService.getAll(), users: this.adminService.getUsers() }).subscribe({
      next: data => {
        this.stats = { totalSalles: data.salles.length, sallesDisponibles: data.salles.filter(s => s.disponible).length, totalReservations: data.reservations.length, totalUsers: data.users.length };
        this.recentReservations = data.reservations.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
        
        data.reservations.forEach(r => {
          if (this.resDistribution[r.statut] !== undefined) {
            this.resDistribution[r.statut]++;
          }
        });

        this.loading = false;
      }, error: () => this.loading = false
    });
  }

  getPercent(val: number) {
    const total = this.stats.totalReservations;
    return total === 0 ? 0 : (val / total) * 100;
  }

  updateStatut(r: Reservation, newStatut: string) {
    if (!confirm('Êtes-vous sûr de vouloir changer le statut ?')) return;
    
    const oldStatut = r.statut;
    this.resService.updateStatut(r.id, newStatut).subscribe({
      next: () => {
        r.statut = newStatut as any;
        this.resDistribution[oldStatut]--;
        this.resDistribution[newStatut]++;
        this.notificationService.toast('Statut mis à jour avec succès', 'success');
      },
      error: () => this.notificationService.toast('Erreur lors de la mise à jour', 'error')
    });
  }

  statusClass(s: string) {
    return { 'badge-warning': s==='EN_ATTENTE', 'badge-success': s==='CONFIRMEE', 'badge-danger': s==='ANNULEE', 'badge-secondary': s==='TERMINEE' };
  }
  statusLabel(s: string) {
    return { EN_ATTENTE: 'Attente', CONFIRMEE: 'Confirmée', ANNULEE: 'Annulée', TERMINEE: 'Terminée' }[s] || s;
  }
}
