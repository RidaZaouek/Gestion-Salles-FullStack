import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { SalleService } from '../../../core/services/salle.service';
import { Salle } from '../../../shared/models/salle.model';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-gestionnaire-salles',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PaginationComponent],
  template: `
    <div class="page">
      <div class="container">
        <div class="section-header">
          <div><h1 class="section-title">Gestion des salles</h1><p class="section-subtitle">{{ salles.length }} salles au total</p></div>
          <button class="btn btn-primary" (click)="openForm()"><i class="fas fa-plus"></i> Nouvelle salle</button>
        </div>

        <!-- Form modal -->
        <div class="modal-overlay" *ngIf="showForm" (click)="closeForm()">
          <div class="modal-card card" (click)="$event.stopPropagation()">
            <div class="card-header">
              <h3>{{ editing ? 'Modifier la salle' : 'Nouvelle salle' }}</h3>
              <button class="close-btn" (click)="closeForm()"><i class="fas fa-times"></i></button>
            </div>
            <div class="card-body">
              <div class="alert alert-error" *ngIf="errorMsg">{{ errorMsg }}</div>
              <form [formGroup]="form" (ngSubmit)="onSubmit()">
                <div class="row-2">
                  <div class="form-group">
                    <label>Nom</label>
                    <input type="text" class="form-control" formControlName="nom">
                  </div>
                  <div class="form-group">
                    <label>Localisation</label>
                    <input type="text" class="form-control" formControlName="localisation">
                  </div>
                </div>
                <div class="row-2">
                  <div class="form-group">
                    <label>Capacité</label>
                    <input type="number" class="form-control" formControlName="capacite">
                  </div>
                  <div class="form-group">
                    <label>Image URL</label>
                    <input type="text" class="form-control" formControlName="imageUrl">
                  </div>
                </div>
                <div class="form-group">
                  <label>Description</label>
                  <textarea class="form-control" formControlName="description" rows="2"></textarea>
                </div>
                <div class="form-group check-group">
                  <input type="checkbox" formControlName="disponible" id="dispo">
                  <label for="dispo">Disponible</label>
                </div>
                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" (click)="closeForm()">Annuler</button>
                  <button type="submit" class="btn btn-primary" [disabled]="loading">
                    <span class="spinner" *ngIf="loading" style="width:.9rem;height:.9rem;border-width:2px"></span>
                    {{ editing ? 'Enregistrer' : 'Créer' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div class="loading-container" *ngIf="loadingSalles"><div class="spinner"></div></div>
        <div class="grid grid-3" *ngIf="!loadingSalles">
          <div class="card salle-card" *ngFor="let s of paginated">
            <div class="card-body">
              <div class="sc-header">
                <h3>{{ s.nom }}</h3>
                <span class="badge" [class.badge-success]="s.disponible" [class.badge-danger]="!s.disponible">{{ s.disponible ? 'Dispo' : 'Indispo' }}</span>
              </div>
              <p class="sc-loc"><i class="fas fa-map-marker-alt"></i> {{ s.localisation }}</p>
              <p class="sc-cap"><i class="fas fa-users"></i> {{ s.capacite }} personnes</p>
              <div class="sc-actions">
                <button class="btn btn-secondary btn-sm" (click)="edit(s)"><i class="fas fa-edit"></i> Modifier</button>
                <button class="btn btn-danger btn-sm" (click)="delete(s)"><i class="fas fa-trash"></i></button>
              </div>
            </div>
          </div>
        </div>
        
        <app-pagination *ngIf="!loadingSalles && salles.length > pageSize" 
          [totalItems]="salles.length" 
          [pageSize]="pageSize" 
          [currentPage]="currentPage" 
          (pageChange)="currentPage = $event; updatePagination()">
        </app-pagination>
        
        <div class="empty-state" *ngIf="!loadingSalles && salles.length === 0">
          <i class="fas fa-building"></i><h3>Aucune salle</h3><p>Créez votre première salle</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay { position: fixed; inset: 0; background: rgba(15,23,42,.5); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 1rem; }
    .modal-card { width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; }
    .close-btn { background: none; border: none; font-size: 1.2rem; color: #64748b; cursor: pointer; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .check-group { display: flex; align-items: center; gap: .6rem; }
    .check-group input { width: auto; }
    .modal-actions { display: flex; justify-content: flex-end; gap: .75rem; margin-top: 1rem; }
    .sc-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: .5rem; }
    .sc-header h3 { font-size: 1rem; font-weight: 700; }
    .sc-loc, .sc-cap { font-size: .85rem; color: #64748b; margin-bottom: .3rem; display: flex; align-items: center; gap: .4rem; }
    .sc-actions { display: flex; gap: .5rem; margin-top: 1rem; }
  `]
})
export class GestionnaireSallesComponent implements OnInit {
  salles: Salle[] = [];
  paginated: Salle[] = [];
  form!: FormGroup;
  showForm = false;
  editing: Salle | null = null;
  loading = false;
  loadingSalles = true;
  errorMsg = '';
  currentPage = 1;
  pageSize = 9;

  constructor(private salleService: SalleService, private fb: FormBuilder) {}

  ngOnInit() { this.load(); }

  load() {
    this.salleService.getAll(true).subscribe({ 
      next: d => { 
        this.salles = d; 
        this.updatePagination();
        this.loadingSalles = false; 
      }, 
      error: () => this.loadingSalles = false 
    });
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginated = this.salles.slice(start, end);
  }

  openForm(salle?: Salle) {
    this.editing = salle || null;
    this.form = this.fb.group({ nom: [salle?.nom || '', Validators.required], localisation: [salle?.localisation || ''], capacite: [salle?.capacite || 1, [Validators.required, Validators.min(1)]], description: [salle?.description || ''], disponible: [salle?.disponible ?? true], imageUrl: [salle?.imageUrl || ''] });
    this.showForm = true; this.errorMsg = '';
  }

  edit(s: Salle) { this.openForm(s); }
  closeForm() { this.showForm = false; this.editing = null; }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true; this.errorMsg = '';
    const req = this.form.value;
    const obs = this.editing ? this.salleService.update(this.editing.id, req) : this.salleService.create(req);
    obs.subscribe({ next: () => { this.loading = false; this.closeForm(); this.load(); }, error: e => { this.errorMsg = e.message; this.loading = false; } });
  }

  delete(s: Salle) {
    if (!confirm(`Supprimer "${s.nom}" ?`)) return;
    this.salleService.delete(s.id).subscribe({ next: () => this.load() });
  }
}
