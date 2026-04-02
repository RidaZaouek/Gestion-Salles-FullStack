package com.salles.jpa.sallebackend;

import com.salles.jpa.sallebackend.entity.User;
import com.salles.jpa.sallebackend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class SalleBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(SalleBackendApplication.class, args);
    }

    @Bean
    public CommandLineRunner initDatabase(UserRepository userRepository, PasswordEncoder passwordEncoder, org.springframework.jdbc.core.JdbcTemplate jdbcTemplate) {
        return args -> {
            // Fix legacy roles in the database
            jdbcTemplate.execute("UPDATE users SET role = 'ROLE_ADMIN' WHERE role = 'ADMIN'");
            jdbcTemplate.execute("UPDATE users SET role = 'ROLE_USER' WHERE role = 'USER'");
            jdbcTemplate.execute("UPDATE users SET role = 'ROLE_GESTIONNAIRE' WHERE role = 'GESTIONNAIRE'");

            String adminEmail = "admin.salle@gmail.com";

            if (userRepository.findByEmail(adminEmail).isEmpty()) {
                User admin = new User();
                admin.setUsername("SuperAdmin");
                admin.setEmail(adminEmail);
                admin.setPassword(passwordEncoder.encode("admin123"));

                // Utilisation du nouvel Enum Role
                admin.setRole(com.salles.jpa.sallebackend.entity.Role.ROLE_ADMIN);

                userRepository.save(admin);

                System.out.println("--------------------------------------");
                System.out.println("SUCCÈS : Administrateur créé !");
                System.out.println("Email : " + adminEmail);
                System.out.println("Mot de passe : admin123");
                System.out.println("--------------------------------------");
            }
        };
    }
}