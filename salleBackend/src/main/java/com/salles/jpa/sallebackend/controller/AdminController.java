package com.salles.jpa.sallebackend.controller;

import com.salles.jpa.sallebackend.dto.UserDTO;
import com.salles.jpa.sallebackend.entity.Role;
import com.salles.jpa.sallebackend.entity.User;
import com.salles.jpa.sallebackend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // GET /api/admin/users — Liste tous les utilisateurs
    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        List<UserDTO> users = userRepository.findAll()
                .stream()
                .map(UserDTO::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    // GET /api/admin/users/{id} — Détail d'un utilisateur
    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(user -> ResponseEntity.ok(new UserDTO(user)))
                .orElse(ResponseEntity.notFound().build());
    }

    // PUT /api/admin/users/{id}/toggle — Activer/Désactiver un utilisateur
    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<?> toggleUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setActive(!user.isActive());
                    userRepository.save(user);
                    return ResponseEntity.ok(new UserDTO(user));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // PUT /api/admin/users/{id}/role — Changer le rôle d'un utilisateur
    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> changeRole(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String newRoleName = body.get("role");
        if (newRoleName == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Le champ 'role' est requis"));
        }

        Role newRole;
        try {
            newRole = Role.valueOf(newRoleName);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Rôle invalide: " + newRoleName));
        }

        return userRepository.findById(id)
                .map(user -> {
                    user.setRole(newRole);
                    userRepository.save(user);
                    return ResponseEntity.ok(new UserDTO(user));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/admin/users/{id} — Supprimer un utilisateur
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Utilisateur supprimé"));
    }
}
