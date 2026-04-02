export interface Salle {
  id: number;
  nom: string;
  capacite: number;
  description: string;
  disponible: boolean;
  admin_id: number;
  equipements: string | string[]; // Adapté pour gérer chaine ou tableau
  localisation?: string;
  imageUrl?: string;
}

export interface SalleRequest {
  nom: string;
  localisation: string;
  capacite: number;
  description: string;
  disponible: boolean;
  imageUrl?: string;
  categorieId?: number;
  equipementIds?: number[];
}

export interface Categorie {
  id: number;
  nom: string;
  description?: string;
}

export interface Equipement {
  id: number;
  nom: string;
  description?: string;
}
