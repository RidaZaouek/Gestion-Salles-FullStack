export interface Reservation {
  id: number;
  salleId: number;
  salleNom: string;
  salleLocalisation: string;
  userId: number;
  userNom: string;
  userEmail: string;
  dateDebut: string;
  dateFin: string;
  motif?: string;
  statut: 'EN_ATTENTE' | 'CONFIRMEE' | 'ANNULEE' | 'TERMINEE';
  createdAt: string;
}

export interface ReservationRequest {
  salleId: number;
  dateDebut: string;
  dateFin: string;
  motif?: string;
}
