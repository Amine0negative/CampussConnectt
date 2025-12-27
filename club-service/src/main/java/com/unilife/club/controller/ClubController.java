package com.unilife.club.controller;

import com.unilife.club.model.Club;
import com.unilife.club.service.ClubService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clubs")
@RequiredArgsConstructor
public class ClubController {
    private final ClubService clubService;

    @GetMapping
    public ResponseEntity<List<Club>> getAllClubs(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        if (page != null && size != null) {
            return ResponseEntity.ok(clubService.getAllClubs(page, size));
        }
        return ResponseEntity.ok(clubService.getAllClubs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Club> getClubById(@PathVariable Long id) {
        return clubService.getClubById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search/findByCategorie")
    public ResponseEntity<List<Club>> getClubsByCategorie(@RequestParam String categorie) {
        return ResponseEntity.ok(clubService.findByCategorie(categorie));
    }

    @GetMapping("/search/findByNomContainingIgnoreCase")
    public ResponseEntity<List<Club>> getClubsByNom(@RequestParam String nom) {
        return ResponseEntity.ok(clubService.findByNomContainingIgnoreCase(nom));
    }

    @PostMapping
    public ResponseEntity<?> createClub(@RequestBody Club club) {
        try {
            // Validate required fields
            if (club.getNom() == null || club.getNom().trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Club name is required"));
            }
            if (club.getResponsable() == null || club.getResponsable().trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Responsible person is required"));
            }
            
            // Store imageUrl even if it's base64 (now that column is TEXT, it can handle it)
            // In production, you'd upload to S3/Cloudinary/etc and store the URL instead
            // For now, we'll store base64 images directly (column is TEXT, so it can handle large strings)
            
            Club createdClub = clubService.createClub(club);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdClub);
        } catch (Exception e) {
            e.printStackTrace(); // Log the error
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to create club: " + e.getMessage());
            if (e.getCause() != null) {
                errorResponse.put("details", e.getCause().getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Club> updateClub(@PathVariable Long id, @RequestBody Club club) {
        return clubService.updateClub(id, club)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClub(@PathVariable Long id) {
        clubService.deleteClub(id);
        return ResponseEntity.noContent().build();
    }
}

