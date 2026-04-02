import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page centered-page">
      <div class="error-container">
        <div class="error-icon"><i class="fas fa-search"></i></div>
        <h1 class="error-title">404</h1>
        <h2 class="error-subtitle">Page introuvable</h2>
        <p class="error-text">Oups ! La page que vous recherchez n'existe pas ou a été déplacée.</p>
        <a routerLink="/" class="btn btn-primary btn-lg" style="display:inline-flex; width:auto;"><i class="fas fa-home"></i> Retour à l'accueil</a>
      </div>
    </div>
  `,
  styles: [`
    .centered-page { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 64px); background: #f8fafc; }
    .error-container { text-align: center; max-width: 400px; padding: 2rem; }
    .error-icon { font-size: 4rem; color: #94a3b8; margin-bottom: 1rem; }
    .error-title { font-size: 5rem; font-weight: 800; color: #3b82f6; margin: 0; line-height: 1; }
    .error-subtitle { font-size: 1.5rem; font-weight: 700; color: #1e293b; margin: 1rem 0 0.5rem; }
    .error-text { color: #64748b; margin-bottom: 2rem; line-height: 1.5; }
  `]
})
export class NotFoundComponent {}
