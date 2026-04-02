📂 salle-frontend/
├── 📂 src/app/
│   ├── 📂 core/                # Code "moteur" de l'application
│   │   ├── 📂 guards/          # Protection des routes (AuthGuard)
│   │   ├── 📂 interceptors/    # Ajout automatique du Token JWT aux requêtes
│   │   │   └── auth.interceptor.ts
│   │   └── 📂 services/        # Appels API vers le Backend
│   │       ├── auth.service.ts
│   │       ├── salle.service.ts
│   │       └── reservation.service.ts
│   ├── 📂 features/            # Pages et fonctionnalités visibles
│   │   ├── 📂 auth/            # Connexion / Inscription
│   │   ├── 📂 salles/          # Gestion des salles
│   │   │   ├── 📂 salles-list/     # Liste des salles (ton composant actuel)
│   │   │   └── 📂 salle-detail/    # Détails d'une salle
│   │   └── 📂 reservations/    # Gestion des réservations
│   │       ├── 📂 create-reservation/ # Formulaire avec date/heure
│   │       └── 📂 my-reservations/    # Liste des réservations de l'utilisateur
│   ├── 📂 shared/              # Éléments réutilisables
│   │   └── 📂 models/          # Interfaces TypeScript
│   │       ├── salle.model.ts      (id, nom, capacite, equipements[])
│   │       ├── user.model.ts
│   │       └── reservation.model.ts
│   └── app.routes.ts           # Définition des chemins (/salles, /login...)
└── angular.json