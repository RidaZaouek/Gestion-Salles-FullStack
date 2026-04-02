import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card card">
        <div class="auth-header">
          <i class="fas fa-building brand-icon"></i>
          <h1>Connexion</h1>
          <p>Accédez à votre espace de réservation</p>
        </div>
        
        <div class="card-body">
          <div class="alert alert-error" *ngIf="errorMsg">
            <i class="fas fa-exclamation-circle"></i> {{ errorMsg }}
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label>Adresse email</label>
              <input 
                type="email" 
                class="form-control" 
                formControlName="email" 
                placeholder="vous@exemple.com"
                [class.is-invalid]="form.get('email')?.invalid && form.get('email')?.touched"
              >
              <div class="form-error" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
                Veuillez entrer un email valide.
              </div>
            </div>

            <div class="form-group">
              <label>Mot de passe</label>
              <input 
                type="password" 
                class="form-control" 
                formControlName="password" 
                placeholder="••••••••"
                [class.is-invalid]="form.get('password')?.invalid && form.get('password')?.touched"
              >
              <div class="form-error" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">
                Le mot de passe est requis.
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-lg w-full" [disabled]="loading">
              <span class="spinner" *ngIf="loading"></span>
              <i class="fas fa-sign-in-alt" *ngIf="!loading"></i>
              {{ loading ? 'Vérification...' : 'Se connecter' }}
            </button>
          </form>

          <p class="auth-footer">
            Pas encore de compte ? <a routerLink="/auth/register">S'inscrire ici</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: calc(100vh - 64px); display: flex; align-items: center; justify-content: center; padding: 2rem; background: #f8fafc; }
    .auth-card { width: 100%; max-width: 420px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); background: white; }
    .auth-header { text-align: center; padding: 2rem 2rem 0; }
    .brand-icon { font-size: 2.5rem; color: #3b82f6; margin-bottom: 1rem; }
    .auth-header h1 { font-size: 1.5rem; font-weight: 700; margin: 0; }
    .auth-header p { color: #64748b; margin-top: 0.5rem; }
    .card-body { padding: 2rem; }
    .form-group { margin-bottom: 1.25rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    .form-control { width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px; transition: border-color 0.2s; }
    .form-control:focus { border-color: #3b82f6; outline: none; }
    .form-control.is-invalid { border-color: #ef4444; }
    .form-error { color: #ef4444; font-size: 0.8rem; margin-top: 0.25rem; }
    .alert-error { background: #fee2e2; color: #991b1b; padding: 0.75rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: 0.9rem; }
    .btn { cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; border: none; transition: background 0.2s; }
    .btn-primary { background: #3b82f6; color: white; }
    .btn-primary:hover:not(:disabled) { background: #2563eb; }
    .btn-primary:disabled { background: #94a3b8; cursor: not-allowed; }
    .w-full { width: 100%; justify-content: center; }
    .auth-footer { text-align: center; margin-top: 1.5rem; font-size: 0.9rem; color: #64748b; }
    .auth-footer a { color: #3b82f6; text-decoration: none; font-weight: 600; }
    .spinner { width: 1rem; height: 1rem; border: 2px solid #ffffff33; border-top: 2px solid white; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  errorMsg = '';

  constructor(
      private fb: FormBuilder,
      private auth: AuthService,
      private router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    // MAPPING : On transforme 'email' en 'username' pour Spring Security
    const credentials = {
      username: this.form.value.email,
      password: this.form.value.password
    };

    this.auth.login(credentials).subscribe({
      next: (response) => {
        console.log('Connexion réussie ! Token reçu.');
        this.router.navigate(['/salles']);
      },
      error: (err) => {
        this.loading = false;
        console.error('Erreur Login:', err);

        // Gestion précise du message d'erreur
        if (err.status === 403 || err.status === 401) {
          this.errorMsg = "Email ou mot de passe incorrect.";
        } else {
          this.errorMsg = "Le serveur ne répond pas. Vérifiez que votre backend est lancé.";
        }
      }
    });
  }
}