import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card card">
        <div class="auth-header">
          <i class="fas fa-user-plus brand-icon"></i>
          <h1>Créer un compte</h1>
          <p>Rejoignez la plateforme de réservation</p>
        </div>
        <div class="card-body">
          <div class="alert alert-error" *ngIf="errorMsg">{{ errorMsg }}</div>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="row-2">
              <div class="form-group">
                <label>Nom</label>
                <input type="text" class="form-control" formControlName="nom" placeholder="Dupont">
                <div class="form-error" *ngIf="form.get('nom')?.invalid && form.get('nom')?.touched">Requis</div>
              </div>
              <div class="form-group">
                <label>Prénom</label>
                <input type="text" class="form-control" formControlName="prenom" placeholder="Jean">
                <div class="form-error" *ngIf="form.get('prenom')?.invalid && form.get('prenom')?.touched">Requis</div>
              </div>
            </div>
            <div class="form-group">
              <label>Email</label>
              <input type="email" class="form-control" formControlName="email" placeholder="vous@exemple.com">
              <div class="form-error" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">Email invalide</div>
            </div>
            <div class="form-group">
              <label>Mot de passe</label>
              <input type="password" class="form-control" formControlName="password" placeholder="Min. 6 caractères">
              <div class="form-error" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">Min. 6 caractères</div>
            </div>
            <div class="form-group">
              <label>Je suis</label>
              <select class="form-control" formControlName="role">
                <option value="ROLE_USER">Utilisateur (réserver des salles)</option>
                <option value="ROLE_GESTIONNAIRE">Gestionnaire (gérer les salles)</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full" [disabled]="loading">
              <span class="spinner" *ngIf="loading" style="width:1rem;height:1rem;border-width:2px"></span>
              <i class="fas fa-user-plus" *ngIf="!loading"></i>
              {{ loading ? 'Création...' : 'Créer mon compte' }}
            </button>
          </form>
          <p class="auth-footer">Déjà un compte ? <a routerLink="/auth/login">Se connecter</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: calc(100vh - 64px); display: flex; align-items: center; justify-content: center; padding: 2rem; background: linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%); }
    .auth-card { width: 100%; max-width: 460px; }
    .auth-header { text-align: center; padding: 2.5rem 2rem 0; }
    .brand-icon { font-size: 2.5rem; color: #3b82f6; margin-bottom: 1rem; display: block; }
    .auth-header h1 { font-size: 1.6rem; font-weight: 700; margin-bottom: .4rem; }
    .auth-header p { color: #64748b; margin-bottom: 1.5rem; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .w-full { width: 100%; justify-content: center; }
    .auth-footer { text-align: center; margin-top: 1.5rem; font-size: .9rem; color: #64748b; }
    .auth-footer a { color: #3b82f6; font-weight: 500; text-decoration: none; }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  errorMsg = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['ROLE_USER']
    });
  }

  // Dans register.component.ts
  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;

    const registerData = {
      nom: this.form.value.nom,
      prenom: this.form.value.prenom,
      email: this.form.value.email,
      password: this.form.value.password,
      role: this.form.value.role
    };

    this.auth.register(registerData).subscribe({
      next: () => this.router.navigate(['/auth/login']),
      error: (e) => {
        this.errorMsg = "Erreur d'inscription";
        this.loading = false;
      }
    });
  }
}
