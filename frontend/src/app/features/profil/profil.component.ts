import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ReservationService } from '../../core/services/reservation.service';
import { NotificationService } from '../../core/services/notification.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface UserProfile {
  id: number;
  email: string;
  username: string;
  role: string;
}

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="container">

        <!-- Loading state -->
        <div *ngIf="profileLoading" class="loading-header card">
          <div class="avatar-circle large skeleton"></div>
          <div class="profile-info">
            <div class="skeleton-text w-200"></div>
            <div class="skeleton-text w-150"></div>
          </div>
        </div>

        <!-- SECTION 1: En-tête profil -->
        <div *ngIf="!profileLoading && userProfile" class="profile-header card">
          <div class="avatar-circle large">
            {{ userProfile.username.charAt(0) }}
          </div>
          <div class="profile-info">
            <h1 class="user-name">{{ userProfile.username }}</h1>
            <p class="user-email">{{ userProfile.email }}</p>
            <span class="badge"
              [class.badge-primary]="userProfile.role === 'ROLE_ADMIN'"
              [class.badge-warning]="userProfile.role === 'ROLE_GESTIONNAIRE'"
              [class.badge-secondary]="userProfile.role === 'ROLE_USER'">
              {{ getRoleName(userProfile.role) }}
            </span>
          </div>
        </div>

        <div class="profile-grid">
          <!-- Colonne Gauche -->
          <div class="grid-left">

            <!-- SECTION 2: Informations personnelles -->
            <div class="card">
              <div class="card-header">
                <h3><i class="fas fa-id-card" style="color:#3b82f6;margin-right:.5rem"></i>Informations personnelles</h3>
              </div>
              <div class="card-body">
                <div *ngIf="profileLoading" class="info-grid">
                  <div class="info-item" *ngFor="let i of [1,2,3,4,5]">
                    <span class="skeleton-text w-80"></span>
                    <span class="skeleton-text w-140"></span>
                  </div>
                </div>
                <div *ngIf="!profileLoading && userProfile" class="info-grid">
                  <div class="info-item">
                    <span class="info-label">Nom</span>
                    <span class="info-value">{{ userProfile.username || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Email</span>
                    <span class="info-value">{{ userProfile.email || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Rôle</span>
                    <span class="info-value">{{ getRoleName(userProfile.role) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Statut du compte</span>
                    <span class="info-value text-success"><i class="fas fa-check-circle"></i> Actif</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION 4: Changer le mot de passe -->
            <div class="card">
              <div class="card-header">
                <h3><i class="fas fa-lock" style="color:#3b82f6;margin-right:.5rem"></i>Changer le mot de passe</h3>
              </div>
              <div class="card-body">
                <form [formGroup]="passwordForm" (ngSubmit)="updatePassword()">
                  <div class="form-group">
                    <label>Mot de passe actuel</label>
                    <input type="password" class="form-control" formControlName="currentPassword" placeholder="Saisissez votre mot de passe actuel">
                  </div>
                  <div class="form-group">
                    <label>Nouveau mot de passe</label>
                    <input type="password" class="form-control" formControlName="newPassword" placeholder="Au moins 6 caractères">
                  </div>
                  <div class="form-group">
                    <label>Confirmer le nouveau mot de passe</label>
                    <input type="password" class="form-control" formControlName="confirmPassword" placeholder="Retapez le nouveau mot de passe">
                    <div class="error-text" *ngIf="passwordForm.errors?.['mismatch'] && passwordForm.get('confirmPassword')?.touched">
                      Les nouveaux mots de passe ne correspondent pas.
                    </div>
                  </div>
                  <button type="submit" class="btn btn-primary" [disabled]="passwordForm.invalid || loading">
                    <span *ngIf="loading"><i class="fas fa-spinner fa-spin"></i></span>
                    <span *ngIf="!loading">Mettre à jour</span>
                  </button>
                </form>
              </div>
            </div>
          </div>

          <!-- Colonne Droite: SECTION 3 Mes statistiques -->
          <div class="grid-right">
            <h3 class="section-title" style="margin-bottom: 1rem; font-size: 1.2rem;">
              <i class="fas fa-chart-bar" style="color:#3b82f6;margin-right:.5rem"></i>Mes statistiques
            </h3>
            <div class="stats-grid">
              <div class="card stat-card">
                <div class="stat-icon bg-blue"><i class="fas fa-calendar-alt"></i></div>
                <div class="stat-content">
                  <span class="stat-value">{{ stats.total }}</span>
                  <span class="stat-label">Réservations totales</span>
                </div>
              </div>
              <div class="card stat-card">
                <div class="stat-icon bg-green"><i class="fas fa-check-circle"></i></div>
                <div class="stat-content">
                  <span class="stat-value">{{ stats.confirmees }}</span>
                  <span class="stat-label">Confirmées</span>
                </div>
              </div>
              <div class="card stat-card">
                <div class="stat-icon bg-yellow"><i class="fas fa-clock"></i></div>
                <div class="stat-content">
                  <span class="stat-value">{{ stats.enAttente }}</span>
                  <span class="stat-label">En attente</span>
                </div>
              </div>
              <div class="card stat-card">
                <div class="stat-icon bg-red"><i class="fas fa-times-circle"></i></div>
                <div class="stat-content">
                  <span class="stat-value">{{ stats.annulees }}</span>
                  <span class="stat-label">Annulées/Refusées</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .profile-header, .loading-header {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      padding: 2rem;
      margin-bottom: 2rem;
    }
    .avatar-circle.large {
      width: 80px; height: 80px; font-size: 2rem;
      background: #3b82f6; color: white; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; text-transform: uppercase; flex-shrink: 0;
    }
    .user-name { font-size: 1.5rem; font-weight: 700; color: #1e293b; margin: 0 0 0.25rem 0; }
    .user-email { color: #64748b; margin: 0 0 0.75rem 0; font-size: 0.95rem; }
    .profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    .info-item { display: flex; flex-direction: column; gap: 0.25rem; }
    .info-label { font-size: 0.85rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
    .info-value { font-size: 1rem; color: #1e293b; font-weight: 500; }
    .text-success { color: #10b981; }
    .stats-grid { display: flex; flex-direction: column; gap: 1rem; }
    .stat-card { display: flex; align-items: center; gap: 1.25rem; padding: 1.5rem; }
    .stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: white; }
    .bg-blue { background: #3b82f6; }
    .bg-green { background: #10b981; }
    .bg-yellow { background: #f59e0b; }
    .bg-red { background: #ef4444; }
    .stat-content { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.5rem; font-weight: 700; color: #1e293b; }
    .stat-label { font-size: 0.9rem; color: #64748b; }
    .error-text { color: #ef4444; font-size: 0.85rem; margin-top: 0.4rem; }
    /* Skeletons */
    .skeleton { background: linear-gradient(90deg,#f0f4f8 25%,#e2e8f0 50%,#f0f4f8 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
    .skeleton-text { display: block; height: 14px; border-radius: 6px; margin-bottom: 6px; }
    .skeleton-text.w-80 { width: 80px; }
    .skeleton-text.w-140 { width: 140px; }
    .skeleton-text.w-150 { width: 150px; }
    .skeleton-text.w-200 { width: 200px; }
    @keyframes shimmer { to { background-position: -200% 0; } }
    @media (max-width: 768px) {
      .profile-grid { grid-template-columns: 1fr; }
      .info-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ProfilComponent implements OnInit {
  passwordForm: FormGroup;
  loading = false;
  userProfile: UserProfile | null = null;
  profileLoading = true;
  stats = { total: 0, confirmees: 0, enAttente: 0, annulees: 0 };

  constructor(
    public auth: AuthService,
    private fb: FormBuilder,
    private reservationService: ReservationService,
    private notificationService: NotificationService,
    private http: HttpClient
  ) {
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.loadUserProfile();
    this.loadStats();
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  getRoleName(role?: string): string {
    switch (role) {
      case 'ROLE_ADMIN': return 'Administrateur';
      case 'ROLE_GESTIONNAIRE': return 'Gestionnaire';
      default: return 'Utilisateur';
    }
  }

  loadUserProfile() {
    this.profileLoading = true;
    this.http.get<UserProfile>(`${environment.apiUrl}/auth/me`).subscribe({
      next: (profile) => {
        this.userProfile = profile;
        this.profileLoading = false;
      },
      error: () => {
        // Fallback sur les données du cache si l'API échoue
        const cur = this.auth.currentUser;
        if (cur) {
          this.userProfile = {
            id: 0,
            email: cur.username,
            username: cur.username,
            role: cur.role
          };
        }
        this.profileLoading = false;
      }
    });
  }

  loadStats() {
    this.reservationService.getMesReservations().subscribe({
      next: (reservations: any[]) => {
        this.stats.total = reservations.length;
        this.stats.confirmees = reservations.filter((r: any) => r.statut === 'CONFIRMEE').length;
        this.stats.enAttente = reservations.filter((r: any) => r.statut === 'EN_ATTENTE').length;
        this.stats.annulees = reservations.filter((r: any) => (r.statut === 'ANNULEE' || r.statut === 'REFUSEE')).length;
      }
    });
  }

  updatePassword() {
    if (this.passwordForm.invalid) return;
    this.loading = true;

    const request = {
      currentPassword: this.passwordForm.value.currentPassword,
      newPassword: this.passwordForm.value.newPassword
    };

    this.http.put(`${environment.apiUrl}/auth/change-password`, request).subscribe({
      next: () => {
        this.loading = false;
        this.notificationService.toast('Mot de passe mis à jour avec succès', 'success');
        this.passwordForm.reset();
      },
      error: (err) => {
        this.loading = false;
        this.notificationService.toast(err.error?.error || 'Erreur lors de la mise à jour', 'error');
      }
    });
  }
}
