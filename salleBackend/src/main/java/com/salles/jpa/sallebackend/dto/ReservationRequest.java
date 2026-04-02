package com.salles.jpa.sallebackend.dto;

import java.time.LocalDateTime;

public class ReservationRequest {
    private Long salleId;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private String motif;

    public Long getSalleId() { return salleId; }
    public void setSalleId(Long salleId) { this.salleId = salleId; }
    public LocalDateTime getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDateTime dateDebut) { this.dateDebut = dateDebut; }
    public LocalDateTime getDateFin() { return dateFin; }
    public void setDateFin(LocalDateTime dateFin) { this.dateFin = dateFin; }
    public String getMotif() { return motif; }
    public void setMotif(String motif) { this.motif = motif; }
}