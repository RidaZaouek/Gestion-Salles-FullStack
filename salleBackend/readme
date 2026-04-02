📂 salle-backend/
├── 📂 src/main/java/com/salles/jpa/sallebackend/
│   ├── 📂 config/             # Configurations additionnelles (CORS, etc.)
│   ├── 📂 controller/         # Points d'entrée (Endpoints API)
│   │   ├── AuthController.java        # Login/Register
│   │   ├── SalleController.java       # CRUD des salles (/salles)
│   │   └── ReservationController.java # Gestion des réservations
│   ├── 📂 entity/             # Modèles de données JPA (PostgreSQL)
│   │   ├── User.java          # Admin/User
│   │   ├── Salle.java         # Nom, Capacité, Description, Equipements
│   │   └── Reservation.java   # Dates, lien User et Salle
│   ├── 📂 repository/         # Interfaces JpaRepository
│   │   ├── UserRepository.java
│   │   ├── SalleRepository.java
│   │   └── ReservationRepository.java
│   ├── 📂 security/           # Sécurité JWT (Très important !)
│   │   ├── SecurityConfig.java# Configuration des accès (PermitAll/Authenticated)
│   │   ├── JwtFilter.java     # Intercepteur de requêtes HTTP pour le Token
│   │   └── JwtUtil.java       # Outil de génération/validation du Token
│   └── 📂 service/            # Logique métier
│       ├── SalleService.java
│       └── ReservationService.java
└── 📂 src/main/resources/
    └── application.properties # Connexion BDD (reservation_db)