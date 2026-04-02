package com.salles.jpa.sallebackend.controller;

import com.salles.jpa.sallebackend.entity.User;
import com.salles.jpa.sallebackend.repository.UserRepository;
import com.salles.jpa.sallebackend.security.JwtUtils;
import com.salles.jpa.sallebackend.dto.LoginRequest;
import com.salles.jpa.sallebackend.dto.RegisterRequest;
import com.salles.jpa.sallebackend.entity.Role;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    public AuthController(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          AuthenticationManager authenticationManager,
                          JwtUtils jwtUtils) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
    }

    @PostMapping("/login") // <--- C'est la suite de ton URL (/auth/login)
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUsername(),
                            loginRequest.getPassword()
                    )
            );

            User user = userRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

            // On passe l'email ET le rôle pour corriger l'erreur "Expected 2 arguments"
            String token = jwtUtils.generateToken(user.getEmail(), user.getRole().name());

            String[] names = user.getUsername() != null ? user.getUsername().split(" ", 2) : new String[]{""};
            String prenom = names.length > 0 ? names[0] : "";
            String nom = names.length > 1 ? names[1] : "";

            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "type", "Bearer",
                    "id", user.getId(),
                    "email", user.getEmail(),
                    "username", user.getEmail(), // garder pour compatibilité si besoin
                    "prenom", prenom,
                    "nom", nom,
                    "role", user.getRole().name()
            ));

        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("error", "Identifiants invalides"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("error", "Non autorisé"));
        }
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "username", user.getUsername(),
                "role", user.getRole().name(),
                "active", user.isActive()
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email déjà utilisé"));
        }

        User user = new User();
        user.setEmail(request.getEmail());
        String fullName = (request.getPrenom() != null ? request.getPrenom() : "") + " " + (request.getNom() != null ? request.getNom() : "");
        user.setUsername(fullName.trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        
        Role assignedRole = Role.ROLE_USER;
        if ("ROLE_GESTIONNAIRE".equals(request.getRole())) {
            assignedRole = Role.ROLE_GESTIONNAIRE;
        }
        user.setRole(assignedRole);

        userRepository.save(user);

        String token = jwtUtils.generateToken(user.getEmail(), user.getRole().name());

        String[] names = user.getUsername() != null ? user.getUsername().split(" ", 2) : new String[]{""};
        String prenom = names.length > 0 ? names[0] : "";
        String nom = names.length > 1 ? names[1] : "";

        return ResponseEntity.ok(Map.of(
                "token", token,
                "type", "Bearer",
                "id", user.getId(),
                "email", user.getEmail(),
                "prenom", prenom,
                "nom", nom,
                "role", user.getRole().name()
        ));
    }
    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody com.salles.jpa.sallebackend.dto.ChangePasswordRequest request, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("error", "Non autorisé"));
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            return ResponseEntity.status(400).body(Map.of("error", "Mot de passe actuel incorrect"));
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Mot de passe mis à jour avec succès"));
    }
}