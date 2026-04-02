import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { User } from '../../../shared/models/user.model';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent],
  template: `
    <div class="page">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Gestion des utilisateurs</h1>
            <p class="section-subtitle">{{ users.length }} comptes enregistrés</p>
          </div>
          <div class="header-actions">
            <select class="filter-select" [(ngModel)]="roleFilter" (ngModelChange)="filterUsers()">
              <option value="">Tous les rôles</option>
              <option value="ROLE_ADMIN">Admin</option>
              <option value="ROLE_GESTIONNAIRE">Gestionnaire</option>
              <option value="ROLE_USER">Utilisateur</option>
            </select>
            <input type="text" [(ngModel)]="search" placeholder="Rechercher..." class="search-input" (ngModelChange)="filterUsers()">
          </div>
        </div>
        <div class="card">
          <div class="loading-container" *ngIf="loading"><div class="spinner"></div></div>
          <div class="table-wrapper" *ngIf="!loading">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Créé le</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let u of paginated" [class.inactive-row]="!u.active">
                  <td>{{ u.id }}</td>
                  <td><strong>{{ u.username }}</strong></td>
                  <td>{{ u.email }}</td>
                  <td>
                    <select class="role-select" [ngModel]="u.role" (ngModelChange)="changeRole(u, $event)" [disabled]="u.role === 'ROLE_ADMIN'">
                      <option value="ROLE_ADMIN">Admin</option>
                      <option value="ROLE_GESTIONNAIRE">Gestionnaire</option>
                      <option value="ROLE_USER">Utilisateur</option>
                    </select>
                  </td>
                  <td>
                    <span class="badge" [class.badge-success]="u.active" [class.badge-danger]="!u.active">
                      {{ u.active ? 'Actif' : 'Inactif' }}
                    </span>
                  </td>
                  <td>{{ u.createdAt | date:'dd/MM/yyyy' }}</td>
                  <td class="actions">
                    <button class="btn btn-sm" [class.btn-danger]="u.active" [class.btn-success]="!u.active" (click)="toggle(u)" [title]="u.active ? 'Désactiver' : 'Activer'">
                      <i class="fas" [class.fa-ban]="u.active" [class.fa-check]="!u.active"></i>
                      {{ u.active ? 'Désactiver' : 'Activer' }}
                    </button>
                    <button class="btn btn-danger btn-sm" (click)="delete(u)" title="Supprimer" [disabled]="u.role === 'ROLE_ADMIN'">
                      <i class="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
            <div class="empty-state" *ngIf="filtered.length === 0" style="padding: 3rem;">
              <i class="fas fa-users" style="font-size: 2rem; color: #94a3b8;"></i>
              <h3>Aucun utilisateur trouvé</h3>
              <p>Aucun utilisateur ne correspond à vos critères de recherche.</p>
            </div>
          </div>
          <app-pagination *ngIf="!loading && filtered.length > pageSize" 
            [totalItems]="filtered.length" 
            [pageSize]="pageSize" 
            [currentPage]="currentPage" 
            (pageChange)="currentPage = $event; updatePagination()" style="padding-bottom: 1.5rem">
          </app-pagination>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .header-actions { display: flex; gap: .75rem; align-items: center; }
    .search-input { padding: .6rem 1rem; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: .9rem; outline: none; width: 220px; transition: border-color .15s; }
    .search-input:focus { border-color: #3b82f6; }
    .filter-select { padding: .6rem 1rem; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: .9rem; outline: none; background: #fff; cursor: pointer; }
    .filter-select:focus { border-color: #3b82f6; }
    .role-select { padding: .35rem .6rem; border: 1.5px solid #e2e8f0; border-radius: 6px; font-size: .82rem; outline: none; background: #fff; cursor: pointer; font-weight: 500; }
    .role-select:focus { border-color: #3b82f6; }
    .role-select:disabled { background: #f1f5f9; cursor: not-allowed; color: #94a3b8; }
    .actions { display: flex; gap: .5rem; }
    .inactive-row { opacity: 0.55; }
    .inactive-row:hover { opacity: 0.8; }
  `]
})
export class AdminUsersComponent implements OnInit {
  users: User[] = [];
  filtered: User[] = [];
  paginated: User[] = [];
  loading = true;
  search = '';
  roleFilter = '';
  currentPage = 1;
  pageSize = 10;

  constructor(private adminService: AdminService, private notify: NotificationService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.adminService.getUsers().subscribe({
      next: d => { this.users = d; this.filterUsers(); this.loading = false; },
      error: () => { this.notify.toast('Erreur lors du chargement des utilisateurs', 'error'); this.loading = false; }
    });
  }

  toggle(u: User) {
    const action = u.active ? 'désactiver' : 'activer';
    this.notify.confirm(
      `Voulez-vous vraiment ${action} l'utilisateur "${u.username}" ?`,
      () => {
        this.adminService.toggleUser(u.id).subscribe({
          next: updated => {
            const i = this.users.findIndex(x => x.id === u.id);
            if (i > -1) this.users[i] = updated;
            this.filterUsers();
            this.notify.toast(`Utilisateur ${action === 'activer' ? 'activé' : 'désactivé'} avec succès`, 'success');
          },
          error: () => this.notify.toast('Erreur lors de la modification', 'error')
        });
      }
    );
  }

  changeRole(u: User, newRole: string) {
    if (newRole === u.role) return;
    const roleLabel: Record<string, string> = { 'ROLE_ADMIN': 'Admin', 'ROLE_GESTIONNAIRE': 'Gestionnaire', 'ROLE_USER': 'Utilisateur' };
    this.notify.confirm(
      `Changer le rôle de "${u.username}" en "${roleLabel[newRole] || newRole}" ?`,
      () => {
        this.adminService.changeRole(u.id, newRole).subscribe({
          next: updated => {
            const i = this.users.findIndex(x => x.id === u.id);
            if (i > -1) this.users[i] = updated;
            this.filterUsers();
            this.notify.toast('Rôle modifié avec succès', 'success');
          },
          error: () => this.notify.toast('Erreur lors du changement de rôle', 'error')
        });
      }
    );
  }

  delete(u: User) {
    this.notify.confirm(
      `Voulez-vous vraiment supprimer l'utilisateur "${u.username}" ? Cette action est irréversible.`,
      () => {
        this.adminService.deleteUser(u.id).subscribe({
          next: () => {
            this.users = this.users.filter(x => x.id !== u.id);
            this.filterUsers();
            this.notify.toast('Utilisateur supprimé', 'success');
          },
          error: () => this.notify.toast('Erreur lors de la suppression', 'error')
        });
      }
    );
  }

  filterUsers() {
    this.filtered = this.users.filter(u => {
      const matchRole = this.roleFilter ? u.role === this.roleFilter : true;
      const matchSearch = this.search
        ? `${u.username} ${u.email}`.toLowerCase().includes(this.search.toLowerCase())
        : true;
      return matchRole && matchSearch;
    });
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginated = this.filtered.slice(start, end);
  }
}
