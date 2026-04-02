package com.salles.jpa.sallebackend.controller;

import com.salles.jpa.sallebackend.entity.Salle;
import com.salles.jpa.sallebackend.entity.User;
import com.salles.jpa.sallebackend.repository.SalleRepository;
import com.salles.jpa.sallebackend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/salles")
public class SalleController {

    @Autowired
    private SalleRepository salleRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> ajouterSalle(@RequestBody Salle salle, Authentication authentication) {
        String email = authentication.getName();
        User admin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Erreur : Admin non trouvé."));

        salle.setAdmin(admin);
        Salle nouvelleSalle = salleRepository.save(salle);
        return ResponseEntity.ok(nouvelleSalle);
    }

    @GetMapping
    public List<Salle> getAllSalles() {
        return salleRepository.findAll();
    }

    @GetMapping("/disponibles")
    public List<Salle> getSallesDisponibles() {
        return salleRepository.findByDisponibleTrue();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Salle> getSalleById(@PathVariable Long id) {
        return salleRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateSalle(@PathVariable Long id, @RequestBody Salle salleDetails, Authentication authentication) {
        return salleRepository.findById(id).map(salle -> {
            salle.setNom(salleDetails.getNom());
            salle.setCapacite(salleDetails.getCapacite());
            salle.setDescription(salleDetails.getDescription());
            salle.setDisponible(salleDetails.isDisponible());
            salle.setEquipements(salleDetails.getEquipements());
            if(salleDetails.getAdmin() != null) {
               salle.setAdmin(salleDetails.getAdmin());
            }
            return ResponseEntity.ok(salleRepository.save(salle));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSalle(@PathVariable Long id, Authentication authentication) {
        return salleRepository.findById(id).map(salle -> {
            salleRepository.delete(salle);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}