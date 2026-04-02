package com.salles.jpa.sallebackend.service;

import com.salles.jpa.sallebackend.dto.ReservationDTO;
import com.salles.jpa.sallebackend.dto.ReservationRequest;
import com.salles.jpa.sallebackend.entity.Reservation;
import com.salles.jpa.sallebackend.entity.Salle;
import com.salles.jpa.sallebackend.entity.User;
import com.salles.jpa.sallebackend.repository.ReservationRepository;
import com.salles.jpa.sallebackend.repository.SalleRepository;
import com.salles.jpa.sallebackend.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final SalleRepository salleRepository;
    private final UserRepository userRepository;

    public ReservationService(ReservationRepository reservationRepository,
                              SalleRepository salleRepository,
                              UserRepository userRepository) {
        this.reservationRepository = reservationRepository;
        this.salleRepository = salleRepository;
        this.userRepository = userRepository;
    }

    // Créer une réservation (Admin, Client, Gestionnaire)
    public ReservationDTO creerReservation(ReservationRequest req, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        Salle salle = salleRepository.findById(req.getSalleId())
                .orElseThrow(() -> new RuntimeException("Salle non trouvée"));

        if (!salle.isDisponible()) {
            throw new RuntimeException("Salle non disponible");
        }

        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setSalle(salle);
        reservation.setDateDebut(req.getDateDebut());
        reservation.setDateFin(req.getDateFin());
        reservation.setMotif(req.getMotif());
        reservation.setStatut(Reservation.StatutReservation.EN_ATTENTE);

        return new ReservationDTO(reservationRepository.save(reservation));
    }

    // Mes réservations (pour l'utilisateur connecté)
    public List<ReservationDTO> getMesReservations(String email) {
        return reservationRepository.findByUserEmailOrderByCreatedAtDesc(email)
                .stream().map(ReservationDTO::new).collect(Collectors.toList());
    }

    // Toutes les réservations (Admin / Gestionnaire)
    public List<ReservationDTO> getToutesLesReservations() {
        return reservationRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(ReservationDTO::new).collect(Collectors.toList());
    }

    // Changer le statut (Admin / Gestionnaire)
    public ReservationDTO changerStatut(Long id, Reservation.StatutReservation statut) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));
        reservation.setStatut(statut);
        return new ReservationDTO(reservationRepository.save(reservation));
    }

    // Annuler sa propre réservation
    public ReservationDTO annulerReservation(Long id, String email) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

        if (!reservation.getUser().getEmail().equals(email)) {
            throw new RuntimeException("Non autorisé");
        }

        reservation.setStatut(Reservation.StatutReservation.ANNULEE);
        return new ReservationDTO(reservationRepository.save(reservation));
    }
}