package com.salles.jpa.sallebackend.service;

import com.salles.jpa.sallebackend.entity.Salle;
import com.salles.jpa.sallebackend.entity.User;
import com.salles.jpa.sallebackend.repository.UserRepository;
import com.salles.jpa.sallebackend.repository.SalleRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.Collections;

@Service
public class SalleService {
    @Autowired
    private SalleRepository salleRepository;

    @Autowired
    private UserRepository userRepository;

    public Salle ajouterSalle(Salle salle, String emailAdmin) {
        // On récupère l'admin par son email
        User admin = userRepository.findByEmail(emailAdmin)
                .orElseThrow(() -> new RuntimeException("Admin non trouvé"));

        // On lie l'admin à la salle
        salle.setAdmin(admin);

        // On sauvegarde
        return salleRepository.save(salle);
    }
}