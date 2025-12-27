package com.unilife.user.controller;

import com.unilife.user.model.User;
import com.unilife.user.repository.UserRepository;
import com.unilife.user.service.UserService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/map")
@RequiredArgsConstructor
public class MapController {
    private final UserRepository userRepository;
    private final UserService userService;
    
    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getUserLocations(
            @RequestParam(required = false) String university,
            @RequestParam(required = false, defaultValue = "true") Boolean locationSharing) {
        
        List<User> users = userRepository.findAll().stream()
                .filter(user -> {
                    if (locationSharing != null && !user.getLocationSharing()) {
                        return false;
                    }
                    if (university != null && !university.isEmpty()) {
                        return university.equals(user.getUniversity());
                    }
                    return user.getLatitude() != null && user.getLongitude() != null;
                })
                .collect(Collectors.toList());
        
        List<Map<String, Object>> locations = users.stream()
                .map(user -> {
                    Map<String, Object> location = new HashMap<>();
                    location.put("id", user.getId());
                    location.put("email", user.getEmail() != null ? user.getEmail() : "");
                    location.put("nom", user.getNom() != null ? user.getNom() : "");
                    location.put("prenom", user.getPrenom() != null ? user.getPrenom() : "");
                    location.put("university", user.getUniversity() != null ? user.getUniversity() : "");
                    location.put("latitude", user.getLatitude() != null ? user.getLatitude() : 0.0);
                    location.put("longitude", user.getLongitude() != null ? user.getLongitude() : 0.0);
                    return location;
                })
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(locations);
    }
    
    @PutMapping("/users/{userId}/location")
    public ResponseEntity<?> updateUserLocation(
            @PathVariable Long userId, @RequestBody LocationUpdateRequest request) {
        try {
            User user = userService.getUserById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
            
            user.setLatitude(request.getLatitude());
            user.setLongitude(request.getLongitude());
            
            User updatedUser = userService.updateUser(userId, user);
            updatedUser.setPassword(null);
            
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @PutMapping("/users/{userId}/location-sharing")
    public ResponseEntity<?> updateLocationSharing(
            @PathVariable Long userId, @RequestBody LocationSharingRequest request) {
        try {
            User user = userService.getUserById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
            
            user.setLocationSharing(request.getLocationSharing());
            
            User updatedUser = userService.updateUser(userId, user);
            updatedUser.setPassword(null);
            
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/events")
    public ResponseEntity<List<Map<String, Object>>> getEventLocations() {
        // This would need to call event-service via Feign or RestTemplate
        // For now, return empty list - this should be implemented in event-service
        return ResponseEntity.ok(List.of());
    }
    
    @GetMapping("/clubs")
    public ResponseEntity<List<Map<String, Object>>> getClubLocations() {
        // This would need to call club-service via Feign or RestTemplate
        // For now, return empty list - this should be implemented in club-service
        return ResponseEntity.ok(List.of());
    }
    
    @Data
    static class LocationUpdateRequest {
        private Double latitude;
        private Double longitude;
    }
    
    @Data
    static class LocationSharingRequest {
        private Boolean locationSharing;
    }
}

