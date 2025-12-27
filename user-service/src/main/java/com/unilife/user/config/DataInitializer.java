package com.unilife.user.config;

import com.unilife.user.model.User;
import com.unilife.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * Automatically creates an admin user on application startup if it doesn't exist
 * This is for development/testing purposes only
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) {
        // Check if admin user already exists
        if (!userRepository.existsByEmail("admin@unilife.com")) {
            User admin = new User();
            admin.setEmail("admin@unilife.com");
            admin.setNom("Admin");
            admin.setPrenom("Admin");
            admin.setTelephone("+1234567890");
            admin.setRole("ADMIN");
            admin.setPassword(passwordEncoder.encode("admin")); // Password: admin
            admin.setActif(true);
            admin.setUniversity("UniLife University");
            admin.setLocationSharing(false);
            admin.setDateInscription(LocalDateTime.now());
            
            userRepository.save(admin);
            System.out.println("============================================");
            System.out.println("Admin user created automatically!");
            System.out.println("Email: admin@unilife.com");
            System.out.println("Password: admin");
            System.out.println("============================================");
        }
    }
}

