package com.salles.jpa.sallebackend.entity;

import jakarta.persistence.*;
@Entity
@Table(name = "salles")
public class Salle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    private int capacite;

    private String description;

    private boolean disponible = true;

    private String equipements;

    @ManyToOne
    @JoinColumn(name = "admin_id", nullable = false)
    private User admin;

    public Salle() {
    }

    public Salle(Long id, String nom, int capacite, String description, boolean disponible, String equipements, User admin) {
        this.id = id;
        this.nom = nom;
        this.capacite = capacite;
        this.description = description;
        this.disponible = disponible;
        this.equipements = equipements;
        this.admin = admin;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public int getCapacite() { return capacite; }
    public void setCapacite(int capacite) { this.capacite = capacite; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }

    public String getEquipements() { return equipements; }
    public void setEquipements(String equipements) { this.equipements = equipements; }

    public User getAdmin() { return admin; }
    public void setAdmin(User admin) { this.admin = admin; }
}