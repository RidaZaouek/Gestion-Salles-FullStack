import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page centered-page">
      <div class="error-container">
        <div class="error-icon text-danger"><i class="fas fa-ban"></i></div>
        <h1 class="error-title text-danger">403</h1>
        <h2 class="error-subtitle">Accès refusé</h2>
        <p class="error-text">Vous n'avez pas les droits nécessaires pour accéder à cette section (Administrateur requis).</p>
        <a routerLink="/" class="btn btn-primary btn-lg" style="display:inline-flex; width:auto;"><i class="fas fa-home"></i> Retour à l'accueil</a>
      </div>
    </div>
  `,
  styles: [`
    .centered-page { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 64px); background: #f8fafc; }
    .error-container { text-align: center; max-width: 450px; padding: 2rem; }
    .error-icon { font-size: 4rem; margin-bottom: 1rem; color: #ef4444; }
    .error-title { font-size: 5rem; font-weight: 800; margin: 0; line-height: 1; color: #ef4444; }
    .error-subtitle { font-size: 1.5rem; font-weight: 700; color: #1e293b; margin: 1rem 0 0.5rem; }
    .error-text { color: #64748b; margin-bottom: 2rem; line-height: 1.5; }
  `]
})
export class UnauthorizedComponent {}
