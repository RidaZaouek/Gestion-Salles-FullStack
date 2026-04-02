package com.salles.jpa.sallebackend.dto;

import com.salles.jpa.sallebackend.entity.Reservation;
import java.time.LocalDateTime;

public class ReservationDTO {

    private Long id;
    private Long salleId;
    private String salleNom;
    private String salleLocalisation;
    private Long userId;
    private String userNom;
    private String userEmail;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private String motif;
    private Reservation.StatutReservation statut;
    private LocalDateTime createdAt;

    // Constructeur depuis entité
    public ReservationDTO(Reservation r) {
        this.id = r.getId();
        this.salleId = r.getSalle().getId();
        this.salleNom = r.getSalle().getNom();
        this.salleLocalisation = r.getSalle().getDescription();
        this.userId = r.getUser().getId();
        this.userNom = r.getUser().getUsername();
        this.userEmail = r.getUser().getEmail();
        this.dateDebut = r.getDateDebut();
        this.dateFin = r.getDateFin();
        this.motif = r.getMotif();
        this.statut = r.getStatut();
        this.createdAt = r.getCreatedAt();
    }

    // Getters
    public Long getId() { return id; }
    public Long getSalleId() { return salleId; }
    public String getSalleNom() { return salleNom; }
    public String getSalleLocalisation() { return salleLocalisation; }
    public Long getUserId() { return userId; }
    public String getUserNom() { return userNom; }
    public String getUserEmail() { return userEmail; }
    public LocalDateTime getDateDebut() { return dateDebut; }
    public LocalDateTime getDateFin() { return dateFin; }
    public String getMotif() { return motif; }
    public Reservation.StatutReservation getStatut() { return statut; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}