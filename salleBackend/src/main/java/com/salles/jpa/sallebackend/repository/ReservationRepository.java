package com.salles.jpa.sallebackend.repository;

import com.salles.jpa.sallebackend.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByUserEmailOrderByCreatedAtDesc(String email);
    List<Reservation> findBySalleIdOrderByDateDebutAsc(Long salleId);
    List<Reservation> findAllByOrderByCreatedAtDesc();
}