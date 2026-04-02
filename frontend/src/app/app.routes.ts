import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { gestionnaireGuard } from './core/guards/gestionnaire.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/salles', pathMatch: 'full' },
  {
    path: 'auth',
    children: [
      { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) }
    ]
  },
  {
    path: 'salles',
    children: [
      { path: '', loadComponent: () => import('./features/salles/list/salles-list.component').then(m => m.SallesListComponent) },
      { path: ':id', loadComponent: () => import('./features/salles/detail/salle-detail.component').then(m => m.SalleDetailComponent) }
    ]
  },
  {
    path: 'reservations',
    canActivate: [authGuard],
    children: [
      { path: 'mes-reservations', loadComponent: () => import('./features/reservations/my-reservations/my-reservations.component').then(m => m.MyReservationsComponent) },
      { path: 'nouvelle/:salleId', loadComponent: () => import('./features/reservations/create/create-reservation.component').then(m => m.CreateReservationComponent) }
    ]
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'users', loadComponent: () => import('./features/admin/users/admin-users.component').then(m => m.AdminUsersComponent) },
      { path: 'salles', loadComponent: () => import('./features/admin/salles/admin-salles.component').then(m => m.AdminSallesComponent) }
    ]
  },
  {
    path: 'gestionnaire',
    canActivate: [authGuard, gestionnaireGuard],
    children: [
      { path: '', redirectTo: 'reservations', pathMatch: 'full' },
      { path: 'reservations', loadComponent: () => import('./features/gestionnaire/reservations/gestionnaire-reservations.component').then(m => m.GestionnaireReservationsComponent) },
      { path: 'salles', loadComponent: () => import('./features/gestionnaire/salles/gestionnaire-salles.component').then(m => m.GestionnaireSallesComponent) }
    ]
  },
  {
    path: 'profil',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profil/profil.component').then(m => m.ProfilComponent)
  },
  { path: 'unauthorized', loadComponent: () => import('./pages/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent) },
  { path: '**', loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent) }
];
