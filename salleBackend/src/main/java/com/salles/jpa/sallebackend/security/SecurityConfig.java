package com.salles.jpa.sallebackend.security;
import org.springframework.http.HttpMethod;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

@Configuration
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    public SecurityConfig(JwtFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(request -> {
                    CorsConfiguration config = new CorsConfiguration();
                    config.setAllowedOrigins(List.of("http://localhost:4200"));
                    config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                    config.setAllowedHeaders(List.of("*"));
                    config.setAllowCredentials(true);
                    return config;
                }))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/login", "/api/auth/register", "/auth/login", "/auth/register").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        
                        // Salles
                        .requestMatchers(HttpMethod.GET, "/salles", "/salles/**", "/api/salles", "/api/salles/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/salles", "/api/salles").hasAnyRole("GESTIONNAIRE", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/salles/**", "/api/salles/**").hasAnyRole("GESTIONNAIRE", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/salles/**", "/api/salles/**").hasAnyRole("GESTIONNAIRE", "ADMIN")
                        
                        // Réservations
                        .requestMatchers(HttpMethod.GET, "/reservations", "/api/reservations").hasAnyRole("GESTIONNAIRE", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/reservations/*/statut", "/api/reservations/*/statut").hasAnyRole("GESTIONNAIRE", "ADMIN")
                        .requestMatchers("/reservations/**", "/api/reservations/**").authenticated()
                        
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}