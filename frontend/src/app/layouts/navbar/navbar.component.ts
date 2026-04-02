import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar">
      <div class="container nav-inner">
        <a routerLink="/" class="brand">
          <i class="fas fa-building"></i>
          <span>RéservSalle</span>
        </a>
        <div class="nav-links">
          <a routerLink="/salles" routerLinkActive="active">
            <i class="fas fa-door-open"></i> Salles
          </a>
          <ng-container *ngIf="auth.isLoggedIn">
            <a routerLink="/reservations/mes-reservations" routerLinkActive="active" *ngIf="!auth.isGestionnaire && !auth.isAdmin">
              <i class="fas fa-calendar-check"></i> Mes réservations
            </a>
            <ng-container *ngIf="auth.isGestionnaire && !auth.isAdmin">
              <a routerLink="/gestionnaire/reservations" routerLinkActive="active">
                <i class="fas fa-calendar-check"></i> Réservations
              </a>
              <a routerLink="/gestionnaire/salles" routerLinkActive="active">
                <i class="fas fa-building"></i> Salles
              </a>
            </ng-container>
            <a *ngIf="auth.isAdmin" routerLink="/admin" routerLinkActive="active">
              <i class="fas fa-cog"></i> Admin
            </a>
          </ng-container>
        </div>
        <div class="nav-actions">
          <ng-container *ngIf="!auth.isLoggedIn">
            <a routerLink="/auth/login" class="btn btn-outline btn-sm">Connexion</a>
            <a routerLink="/auth/register" class="btn btn-primary btn-sm">Inscription</a>
          </ng-container>
          <ng-container *ngIf="auth.isLoggedIn">
            <a routerLink="/profil" class="user-info-link">
              <div class="avatar-circle">
                {{ auth.currentUser?.username?.charAt(0) }}
              </div>
              <span>{{ auth.currentUser?.username }}</span>
            </a>
            <button (click)="logout()" class="btn btn-secondary btn-sm">
              <i class="fas fa-sign-out-alt"></i> Déconnexion
            </button>
          </ng-container>
        </div>
        <button class="menu-toggle" (click)="menuOpen = !menuOpen">
          <i class="fas" [class.fa-bars]="!menuOpen" [class.fa-times]="menuOpen"></i>
        </button>
      </div>
      <div class="mobile-menu" *ngIf="menuOpen">
        <a routerLink="/salles" (click)="menuOpen=false">Salles</a>
        <a *ngIf="auth.isLoggedIn && !auth.isGestionnaire && !auth.isAdmin" routerLink="/reservations/mes-reservations" (click)="menuOpen=false">Mes réservations</a>
        <a *ngIf="auth.isGestionnaire && !auth.isAdmin" routerLink="/gestionnaire/reservations" (click)="menuOpen=false">Réservations</a>
        <a *ngIf="auth.isGestionnaire && !auth.isAdmin" routerLink="/gestionnaire/salles" (click)="menuOpen=false">Gestion Salles</a>
        <a *ngIf="auth.isAdmin" routerLink="/admin" (click)="menuOpen=false">Administration</a>
        <a *ngIf="!auth.isLoggedIn" routerLink="/auth/login" (click)="menuOpen=false">Connexion</a>
        <a *ngIf="!auth.isLoggedIn" routerLink="/auth/register" (click)="menuOpen=false">Inscription</a>
        <a *ngIf="auth.isLoggedIn" (click)="logout(); menuOpen=false" style="cursor:pointer">Déconnexion</a>
      </div>
    </nav>
  `,
  styles: [`
    .navbar { background: #fff; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 100; height: 64px; }
    .nav-inner { display: flex; align-items: center; gap: 2rem; height: 64px; }
    .brand { display: flex; align-items: center; gap: .6rem; font-weight: 700; font-size: 1.1rem; color: #1e293b; text-decoration: none; }
    .brand i { color: #3b82f6; font-size: 1.3rem; }
    .nav-links { display: flex; align-items: center; gap: .25rem; flex: 1; }
    .nav-links a { padding: .5rem .85rem; border-radius: 8px; color: #64748b; text-decoration: none; font-size: .9rem; font-weight: 500; transition: all .15s; display: flex; align-items: center; gap: .4rem; }
    .nav-links a:hover, .nav-links a.active { background: #eff6ff; color: #2563eb; }
    .nav-actions { display: flex; align-items: center; gap: .75rem; margin-left: auto; }
    .user-info-link { display: flex; align-items: center; gap: 0.5rem; text-decoration: none; color: #475569; font-size: 0.88rem; font-weight: 500; padding: 0.4rem 0.75rem; border-radius: 8px; transition: background 0.15s; }
    .user-info-link:hover { background: #eff6ff; color: #2563eb; }
    .avatar-circle { width: 34px; height: 34px; border-radius: 50%; background: #3b82f6; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.78rem; font-weight: 700; flex-shrink: 0; text-transform: uppercase; }
    .menu-toggle { display: none; background: none; border: none; font-size: 1.3rem; color: #475569; cursor: pointer; padding: .5rem; }
    .mobile-menu { display: none; flex-direction: column; padding: 1rem 1.5rem; border-top: 1px solid #e2e8f0; background: #fff; }
    .mobile-menu a { padding: .75rem 0; color: #1e293b; text-decoration: none; font-weight: 500; border-bottom: 1px solid #f1f5f9; }
    @media (max-width: 768px) {
      .nav-links, .nav-actions { display: none; }
      .menu-toggle { display: block; margin-left: auto; }
      .mobile-menu { display: flex; }
    }
  `]
})
export class NavbarComponent {
  menuOpen = false;
  constructor(public auth: AuthService, private notificationService: NotificationService) {}

  logout() {
    this.notificationService.confirm(
      'Voulez-vous vraiment vous déconnecter ?',
      () => {
        this.auth.logout();
        this.notificationService.toast('Déconnexion réussie.', 'success');
      }
    );
  }
}
