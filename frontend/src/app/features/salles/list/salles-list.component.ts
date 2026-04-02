import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SalleService } from '../../../core/services/salle.service';
import { Salle } from '../../../shared/models/salle.model';

import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-salles-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, PaginationComponent],
  template: `
    <div class="page">
      <div class="container">
        <div class="hero">
          <h1>Réservez votre salle</h1>
          <p>Trouvez et réservez la salle idéale pour vos réunions et événements</p>
          <div class="search-bar">
            <i class="fas fa-search"></i>
            <input type="text" [(ngModel)]="search" placeholder="Rechercher par nom ou description..." (input)="filterSalles()">
          </div>
        </div>

        <div class="filters">
          <button class="filter-btn" [class.active]="!filterDisponible" (click)="filterDisponible=false; filterSalles()">
            Toutes ({{ salles.length }})
          </button>
          <button class="filter-btn" [class.active]="filterDisponible" (click)="filterDisponible=true; filterSalles()">
            <i class="fas fa-check-circle"></i> Disponibles
          </button>
        </div>

        <div class="loading-container" *ngIf="loading">
          <div class="spinner"></div>
        </div>

        <div class="grid grid-3" *ngIf="!loading">
          <div class="card salle-card" *ngFor="let salle of paginatedSalles">
            <div class="salle-img-wrap">
              <div class="salle-img-placeholder">
                <i class="fas fa-building"></i>
              </div>
              <span class="salle-badge" [class.badge-success]="salle.disponible" [class.badge-danger]="!salle.disponible">
                {{ salle.disponible ? 'Disponible' : 'Indisponible' }}
              </span>
            </div>
            <div class="card-body">
              <h3 class="salle-name">{{ salle.nom }}</h3>
              <p class="salle-desc">{{ salle.description }}</p>
              
              <div class="salle-meta">
                <span><i class="fas fa-users"></i> {{ salle.capacite }} personnes</span>
                <span><i class="fas fa-id-badge"></i> Admin: {{ salle.admin_id }}</span>
              </div>

              <a [routerLink]="['/salles', salle.id]" class="btn btn-primary w-full mt">
                Voir et réserver
              </a>
            </div>
          </div>
        </div>

        <app-pagination *ngIf="!loading && filtered.length > pageSize" 
          [totalItems]="filtered.length" 
          [pageSize]="pageSize" 
          [currentPage]="currentPage" 
          (pageChange)="currentPage = $event; updatePagination()">
        </app-pagination>

        <div class="empty-state" *ngIf="!loading && filtered.length === 0">
          <i class="fas fa-building"></i>
          <h3>Aucune salle trouvée</h3>
          <p>Essayez de modifier vos critères de recherche</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hero { text-align: center; padding: 3rem 1rem 2rem; }
    .hero h1 { font-size: 2.2rem; font-weight: 800; color: #1e293b; margin-bottom: .75rem; }
    .hero p { font-size: 1.1rem; color: #64748b; margin-bottom: 2rem; }
    .search-bar { display: flex; align-items: center; gap: .75rem; max-width: 500px; margin: 0 auto; background: #fff; border: 1.5px solid #e2e8f0; border-radius: 999px; padding: .65rem 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    .search-bar i { color: #94a3b8; }
    .search-bar input { border: none; outline: none; width: 100%; font-size: .95rem; }
    .filters { display: flex; gap: .75rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .filter-btn { padding: .5rem 1.1rem; border-radius: 999px; border: 1.5px solid #e2e8f0; background: #fff; color: #64748b; font-size: .88rem; font-weight: 500; cursor: pointer; transition: all .15s; display: flex; align-items: center; gap: .4rem; }
    .filter-btn.active { background: #3b82f6; border-color: #3b82f6; color: #fff; }
    .salle-card { transition: transform .2s, box-shadow .2s; display: flex; flex-direction: column; }
    .salle-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,.1); }
    .salle-img-wrap { position: relative; }
    .salle-img-placeholder { height: 180px; background: linear-gradient(135deg, #eff6ff, #dbeafe); display: flex; align-items: center; justify-content: center; color: #93c5fd; font-size: 3rem; border-radius: 8px 8px 0 0; }
    .salle-badge { position: absolute; top: .75rem; right: .75rem; padding: .25rem .7rem; border-radius: 999px; font-size: .75rem; font-weight: 600; }
    .badge-success { background: #dcfce7; color: #15803d; }
    .badge-danger { background: #fee2e2; color: #991b1b; }
    .card-body { padding: 1.25rem; display: flex; flex-direction: column; flex-grow: 1; }
    .salle-name { font-size: 1.1rem; font-weight: 700; margin-bottom: .5rem; color: #1e293b; }
    .salle-desc { font-size: .88rem; color: #64748b; margin-bottom: 1rem; line-height: 1.5; min-height: 2.6rem; }
    .salle-meta { display: flex; justify-content: space-between; font-size: .82rem; color: #64748b; margin-bottom: 1.25rem; }
    .salle-meta span { display: flex; align-items: center; gap: .35rem; }
    .w-full { width: 100%; display: flex; justify-content: center; }
    .mt { margin-top: auto; }
  `]
})
export class SallesListComponent implements OnInit {
  salles: Salle[] = [];
  filtered: Salle[] = [];
  paginatedSalles: Salle[] = [];
  search = '';
  filterDisponible = false;
  loading = true;
  currentPage = 1;
  pageSize = 10;

  constructor(private salleService: SalleService) {}

  ngOnInit() {
    this.salleService.getAll().subscribe({
      next: (data) => {
        this.salles = data;
        this.filtered = data;
        this.updatePagination();
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  filterSalles() {
    const searchTerm = this.search.toLowerCase();
    this.filtered = this.salles.filter(s => {
      const matchSearch = !this.search ||
          s.nom.toLowerCase().includes(searchTerm) ||
          (s.description && s.description.toLowerCase().includes(searchTerm));

      const matchDisp = !this.filterDisponible || s.disponible === true;

      return matchSearch && matchDisp;
    });
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedSalles = this.filtered.slice(start, end);
  }
}