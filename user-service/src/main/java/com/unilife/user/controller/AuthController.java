package com.unilife.user.controller;

import com.unilife.user.model.User;
import com.unilife.user.service.AuthService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            User user = new User();
            user.setEmail(request.getEmail());
            user.setPassword(request.getPassword());
            user.setNom(request.getNom());
            user.setPrenom(request.getPrenom());
            user.setTelephone(request.getTelephone());
            user.setUniversity(request.getUniversity());
            user.setLocationSharing(request.getLocationSharing() != null ? request.getLocationSharing() : false);
            user.setProfilePicture(request.getProfilePicture());
            user.setRole("STUDENT");
            user.setActif(true);
            
            User createdUser = authService.registerUser(user);
            String token = authService.generateToken(createdUser);
            
            // Remove password from response
            createdUser.setPassword(null);
            
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("user", createdUser);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            User user = authService.loginUser(request.getEmail(), request.getPassword());
            String token = authService.generateToken(user);
            
            // Remove password from response
            user.setPassword(null);
            
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("user", user);
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String email = authService.extractEmail(token);
            Optional<User> userOpt = authService.getUserByEmail(email);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                user.setPassword(null);
                return ResponseEntity.ok(user);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "User not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid or expired token"));
        }
    }
    
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        // In a stateless JWT system, logout is handled client-side by removing the token
        // For server-side logout, you'd need a token blacklist (Redis, etc.)
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }
    
    @PostMapping("/generate-hash")
    public ResponseEntity<?> generateHash(@RequestBody PasswordHashRequest request) {
        // Utility endpoint to generate BCrypt hash for SQL scripts
        // This is for development/testing only - should be removed in production
        String hash = authService.generatePasswordHash(request.getPassword());
        return ResponseEntity.ok(Map.of("password", request.getPassword(), "hash", hash));
    }
    
    @Data
    static class RegisterRequest {
        private String email;
        private String password;
        private String nom;
        private String prenom;
        private String telephone;
        private String university;
        private Boolean locationSharing;
        private String profilePicture;
    }
    
    @Data
    static class LoginRequest {
        private String email;
        private String password;
    }
    
    @Data
    static class PasswordHashRequest {
        private String password;
    }
}

