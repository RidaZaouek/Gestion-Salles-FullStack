import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SalleService } from '../../../core/services/salle.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { Salle } from '../../../shared/models/salle.model';
import { EquipementsPipe } from '../../../shared/pipes/equipements.pipe';

export const dateReservationValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const start = control.get('dateDebut')?.value;
  const end = control.get('dateFin')?.value;
  
  if (!start || !end) return null;
  
  const startDate = new Date(start);
  const endDate = new Date(end);
  const now = new Date();
  
  if (startDate < now) {
    return { pastDate: true };
  }
  
  if (endDate <= startDate) {
    return { endBeforeStart: true };
  }
  
  const diffHours = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60);
  if (diffHours > 8) {
    return { maxDuration: true };
  }
  
  return null;
};

@Component({
  selector: 'app-create-reservation',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, EquipementsPipe],
  template: `
    <div class="page">
      <div class="container">
        <a routerLink="/salles" class="back-link"><i class="fas fa-arrow-left"></i> Retour aux salles</a>
        
        <div class="create-grid" *ngIf="salle">
          <div class="card salle-info">
            <div class="card-header"><h3><i class="fas fa-building"></i> Salle sélectionnée</h3></div>
            <div class="card-body">
              <h2>{{ salle.nom }}</h2>
              <div class="info-row">
                <i class="fas fa-users"></i> 
                <span>{{ salle.capacite }} personnes max</span>
              </div>

              <div class="equip-list" *ngIf="salle.equipements">
                <p class="equip-title">Équipements inclus :</p>
                <div class="tags-container" *ngIf="salle.equipements">
                  <span class="equip-tag" *ngFor="let e of salle.equipements | equipements">{{ e }}</span>
                </div>
              </div>
              
              <p class="salle-desc-mini">{{ salle.description }}</p>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3><i class="fas fa-calendar-plus"></i> Nouvelle réservation</h3></div>
            <div class="card-body">
              <div class="alert alert-error" *ngIf="errorMsg">{{ errorMsg }}</div>
              <div class="alert alert-success" *ngIf="successMsg">{{ successMsg }}</div>
              
              <form [formGroup]="form" (ngSubmit)="onSubmit()">
                <div class="form-error" style="margin-bottom: 1rem;" *ngIf="form.hasError('pastDate')">La date de début doit être dans le futur.</div>
                <div class="form-error" style="margin-bottom: 1rem;" *ngIf="form.hasError('endBeforeStart')">La date de fin doit être après la date de début.</div>
                <div class="form-error" style="margin-bottom: 1rem;" *ngIf="form.hasError('maxDuration')">La durée ne peut pas excéder 8 heures.</div>
                
                <div class="form-group">
                  <label>Date et heure de début</label>
                  <input type="datetime-local" class="form-control" formControlName="dateDebut">
                  <div class="form-error" *ngIf="form.get('dateDebut')?.invalid && form.get('dateDebut')?.touched">Requis</div>
                </div>
                
                <div class="form-group">
                  <label>Date et heure de fin</label>
                  <input type="datetime-local" class="form-control" formControlName="dateFin">
                  <div class="form-error" *ngIf="form.get('dateFin')?.invalid && form.get('dateFin')?.touched">Requis</div>
                </div>
                
                <div class="form-group">
                  <label>Motif de réservation <span class="optional">(optionnel)</span></label>
                  <textarea class="form-control" formControlName="motif" rows="3" placeholder="Réunion, formation..."></textarea>
                </div>

                <div class="duration-info" *ngIf="duration">
                  <i class="fas fa-clock"></i> Durée estimée : <strong>{{ duration }}</strong>
                </div>

                <button type="submit" class="btn btn-primary btn-lg w-full" [disabled]="loading">
                  <span class="spinner" *ngIf="loading" style="width:1rem;height:1rem"></span>
                  <i class="fas fa-check" *ngIf="!loading"></i>
                  {{ loading ? 'Enregistrement...' : 'Confirmer la réservation' }}
                </button>
              </form>
            </div>
          </div>
        </div>
        
        <div class="loading-container" *ngIf="loadingSalle">
          <div class="spinner"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .back-link { display: inline-flex; align-items: center; gap: .5rem; color: #64748b; text-decoration: none; font-size: .9rem; margin-bottom: 1.5rem; }
    .create-grid { display: grid; grid-template-columns: 1fr 1.6fr; gap: 2rem; }
    .salle-info h2 { font-size: 1.5rem; font-weight: 700; color: #1e293b; margin-bottom: 1rem; }
    .info-row { display: flex; align-items: center; gap: .6rem; color: #475569; margin-bottom: 1rem; }
    .salle-desc-mini { font-size: .9rem; color: #64748b; margin-top: 1.5rem; line-height: 1.5; font-style: italic; }
    .equip-list { margin-top: 1.2rem; padding-top: 1.2rem; border-top: 1px solid #f1f5f9; }
    .equip-title { font-size: .8rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; margin-bottom: .75rem; }
    .tags-container { display: flex; flex-wrap: wrap; gap: .4rem; }
    .equip-tag { background: #eff6ff; color: #3b82f6; padding: .3rem .7rem; border-radius: 6px; font-size: .75rem; font-weight: 500; border: 1px solid #dbeafe; }
    .duration-info { background: #f0fdf4; color: #166534; padding: .75rem 1rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: .9rem; border: 1px solid #dcfce7; }
    .optional { font-size: .8rem; color: #94a3b8; }
    .w-full { width: 100%; display: flex; justify-content: center; }
    @media (max-width: 768px) { .create-grid { grid-template-columns: 1fr; } }
  `]
})
export class CreateReservationComponent implements OnInit {
  salle: Salle | null = null;
  form: FormGroup;
  loading = false;
  loadingSalle = true;
  errorMsg = '';
  successMsg = '';

  get duration(): string {
    const d = this.form.get('dateDebut')?.value;
    const f = this.form.get('dateFin')?.value;
    if (!d || !f) return '';
    const diff = (new Date(f).getTime() - new Date(d).getTime()) / 60000;
    if (diff <= 0) return '';
    const h = Math.floor(diff / 60), m = diff % 60;
    return h > 0 ? `${h}h ${m > 0 ? m + 'min' : ''}` : `${m}min`;
  }

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private fb: FormBuilder,
      private salleService: SalleService,
      private reservationService: ReservationService
  ) {
    this.form = this.fb.group({
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      motif: ['']
    }, { validators: dateReservationValidator });
  }

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('salleId'));
    this.salleService.getById(id).subscribe({
      next: (data) => {
        this.salle = data;
        this.loadingSalle = false;
      },
      error: () => this.loadingSalle = false
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';
    const v = this.form.value;

    this.reservationService.create({
      salleId: this.salle!.id,
      dateDebut: new Date(v.dateDebut).toISOString(),
      dateFin: new Date(v.dateFin).toISOString(),
      motif: v.motif
    }).subscribe({
      next: () => {
        this.successMsg = 'Réservation créée avec succès !';
        setTimeout(() => this.router.navigate(['/reservations/mes-reservations']), 1500);
      },
      error: (e) => {
        this.errorMsg = "Erreur lors de la réservation. Veuillez vérifier les horaires.";
        this.loading = false;
      }
    });
  }
}