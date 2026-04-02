import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SalleService } from '../../../core/services/salle.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { AuthService } from '../../../core/services/auth.service';
import { Salle } from '../../../shared/models/salle.model';
import { Reservation } from '../../../shared/models/reservation.model';
import { EquipementsPipe } from '../../../shared/pipes/equipements.pipe';

@Component({
  selector: 'app-salle-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, EquipementsPipe],
  template: `
    <div class="page" *ngIf="salle">
      <div class="container">
        <a routerLink="/salles" class="back-link"><i class="fas fa-arrow-left"></i> Retour aux salles</a>
        
        <div class="detail-grid">
          <div>
            <div class="detail-img-wrap">
              <div class="detail-img-placeholder">
                <i class="fas fa-building"></i>
              </div>
            </div>
          </div>

          <div>
            <div class="card">
              <div class="card-body">
                <div class="detail-header">
                  <div>
                    <h1>{{ salle.nom }}</h1>
                    </div>
                  <span class="dispo-badge" [class.dispo]="salle.disponible" [class.indispo]="!salle.disponible">
                    <i class="fas" [class.fa-check-circle]="salle.disponible" [class.fa-times-circle]="!salle.disponible"></i>
                    {{ salle.disponible ? 'Disponible' : 'Indisponible' }}
                  </span>
                </div>

                <div class="info-grid">
                  <div class="info-item">
                    <i class="fas fa-users"></i>
                    <div>
                      <span>Capacité</span>
                      <strong>{{ salle.capacite }} personnes</strong>
                    </div>
                  </div>
                  <div class="info-item">
                    <i class="fas fa-id-badge"></i>
                    <div>
                      <span>ID Administrateur</span>
                      <strong>{{ salle.admin_id }}</strong>
                    </div>
                  </div>
                </div>

                <p class="description">{{ salle.description }}</p>

                <div class="equip-section" *ngIf="salle.equipements">
                  <h4><i class="fas fa-plug"></i> Équipements inclus</h4>
                  <div class="tags-container">
                    <span class="equip-tag" *ngFor="let e of salle.equipements | equipements">{{ e }}</span>
                  </div>
                </div>

                <div class="reservations-section" *ngIf="reservations.length > 0">
                  <h4><i class="fas fa-calendar-alt"></i> Créneaux réservés</h4>
                  <ul class="res-list">
                    <li *ngFor="let r of reservations">
                      <i class="fas fa-circle" [ngClass]="r.statut === 'CONFIRMEE' ? 'text-success' : 'text-warning'"></i>
                      {{ r.dateDebut | date:'dd/MM HH:mm' }} - {{ r.dateFin | date:'HH:mm' }} 
                      <span class="res-statut">({{ statusLabel(r.statut) }})</span>
                    </li>
                  </ul>
                </div>
                <div class="alert alert-info" *ngIf="reservations.length === 0" style="margin-bottom: 1.5rem">
                  <i class="fas fa-calendar-check"></i> Aucun créneau réservé, soyez le premier !
                </div>

                <ng-container *ngIf="salle.disponible">
                  <a *ngIf="auth.isLoggedIn" [routerLink]="['/reservations/nouvelle', salle.id]" class="btn btn-primary btn-lg w-full">
                    <i class="fas fa-calendar-plus"></i> Réserver cette salle
                  </a>
                  <a *ngIf="!auth.isLoggedIn" routerLink="/auth/login" class="btn btn-outline btn-lg w-full">
                    <i class="fas fa-sign-in-alt"></i> Connectez-vous pour réserver
                  </a>
                </ng-container>

                <div class="alert alert-error" *ngIf="!salle.disponible" style="margin-top:1rem">
                  <i class="fas fa-info-circle"></i> Cette salle n'est pas disponible actuellement.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="loading-container" *ngIf="loading">
      <div class="spinner"></div>
    </div>
  `,
  styles: [`
    .back-link { display: inline-flex; align-items: center; gap: .5rem; color: #64748b; text-decoration: none; font-size: .9rem; margin-bottom: 1.5rem; }
    .back-link:hover { color: #3b82f6; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1.5fr; gap: 2rem; }
    .detail-img-placeholder { height: 350px; background: linear-gradient(135deg,#eff6ff,#dbeafe); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #93c5fd; font-size: 5rem; }
    .detail-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
    h1 { font-size: 1.8rem; font-weight: 800; color: #1e293b; }
    .dispo-badge { padding: .4rem 1rem; border-radius: 999px; font-size: .85rem; font-weight: 600; display: flex; align-items: center; gap: .4rem; }
    .dispo { background: #dcfce7; color: #15803d; }
    .indispo { background: #fee2e2; color: #991b1b; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; }
    .info-item { display: flex; align-items: center; gap: .75rem; padding: 1rem; background: #f8fafc; border-radius: 10px; border: 1px solid #f1f5f9; }
    .info-item i { font-size: 1.3rem; color: #3b82f6; }
    .info-item div { display: flex; flex-direction: column; }
    .info-item span { font-size: .75rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.025em; }
    .info-item strong { font-size: 1rem; font-weight: 600; color: #334155; }
    .description { color: #64748b; line-height: 1.7; margin-bottom: 1.5rem; font-size: 1.05rem; }
    .equip-section, .reservations-section { margin-bottom: 1.5rem; background: #f8fafc; padding: 1rem; border-radius: 10px; border: 1px solid #f1f5f9; }
    .equip-section h4, .reservations-section h4 { font-size: 1rem; color: #1e293b; margin-bottom: .75rem; display: flex; align-items: center; gap: .5rem; }
    .equip-section h4 i, .reservations-section h4 i { color: #3b82f6; }
    .tags-container { display: flex; flex-wrap: wrap; gap: .4rem; }
    .equip-tag { background: #eff6ff; color: #3b82f6; padding: .3rem .7rem; border-radius: 6px; font-size: .75rem; font-weight: 500; border: 1px solid #dbeafe; }
    .res-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .5rem;}
    .res-list li { font-size: .9rem; color: #475569; display: flex; align-items: center; gap: .5rem; }
    .text-success { color: #10b981; font-size: .6rem; }
    .text-warning { color: #f59e0b; font-size: .6rem; }
    .res-statut { font-size: .75rem; color: #94a3b8; }
    .w-full { width: 100%; display: flex; justify-content: center; }
    @media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } }
  `]
})
export class SalleDetailComponent implements OnInit {
  salle: Salle | null = null;
  reservations: Reservation[] = [];
  loading = true;

  constructor(
      private route: ActivatedRoute,
      private salleService: SalleService,
      private reservationService: ReservationService,
      public auth: AuthService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.salleService.getById(id).subscribe({
        next: data => {
          this.salle = data;
          this.loadReservations(id);
        },
        error: () => this.loading = false
      });
    }
  }

  loadReservations(salleId: number) {
    this.reservationService.getReservationsBySalle(salleId).subscribe({
      next: res => {
        // Garder seulement les futures non annulées
        this.reservations = res.filter(r => 
          (r.statut === 'CONFIRMEE' || r.statut === 'EN_ATTENTE') && 
          new Date(r.dateFin).getTime() > new Date().getTime()
        ).sort((a,b) => new Date(a.dateDebut).getTime() - new Date(b.dateDebut).getTime());
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  statusLabel(s: string) {
    return { EN_ATTENTE: 'En attente', CONFIRMEE: 'Confirmée' }[s] || s;
  }
}