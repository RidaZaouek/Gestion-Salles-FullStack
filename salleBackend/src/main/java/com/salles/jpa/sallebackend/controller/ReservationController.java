package com.salles.jpa.sallebackend.controller;

import com.salles.jpa.sallebackend.dto.ReservationDTO;
import com.salles.jpa.sallebackend.dto.ReservationRequest;
import com.salles.jpa.sallebackend.entity.Reservation;
import com.salles.jpa.sallebackend.service.ReservationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    // POST /reservations — créer une réservation (tout utilisateur connecté)
    @PostMapping
    public ResponseEntity<ReservationDTO> creer(@RequestBody ReservationRequest req,
                                                Authentication auth) {
        return ResponseEntity.ok(reservationService.creerReservation(req, auth.getName()));
    }

    // GET /reservations/mes-reservations — mes réservations
    @GetMapping("/mes-reservations")
    public ResponseEntity<List<ReservationDTO>> mesReservations(Authentication auth) {
        return ResponseEntity.ok(reservationService.getMesReservations(auth.getName()));
    }

    // GET /reservations — retourner mes réservations (USER) ou toutes (ADMIN/GESTIONNAIRE)
    @GetMapping
    public ResponseEntity<List<ReservationDTO>> getReservations(Authentication auth) {
        boolean isManager = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_GESTIONNAIRE"));
        
        if (isManager) {
            return ResponseEntity.ok(reservationService.getToutesLesReservations());
        }
        return ResponseEntity.ok(reservationService.getMesReservations(auth.getName()));
    }

    // GET /reservations/toutes — API de compatibilité (si encore utilisée)
    @GetMapping("/toutes")
    public ResponseEntity<List<ReservationDTO>> toutes() {
        return ResponseEntity.ok(reservationService.getToutesLesReservations());
    }

    // PUT /reservations/{id}/statut — changer statut (Admin/Gestionnaire)
    @PutMapping("/{id}/statut")
    public ResponseEntity<ReservationDTO> changerStatut(@PathVariable Long id,
                                                        @RequestParam Reservation.StatutReservation statut) {
        return ResponseEntity.ok(reservationService.changerStatut(id, statut));
    }

    // DELETE /reservations/{id} — annuler sa propre réservation
    @DeleteMapping("/{id}")
    public ResponseEntity<ReservationDTO> annuler(@PathVariable Long id,
                                                  Authentication auth) {
        return ResponseEntity.ok(reservationService.annulerReservation(id, auth.getName()));
    }
}