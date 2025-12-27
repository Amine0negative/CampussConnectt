package com.unilife.club.controller;

import com.unilife.club.dto.AnnonceDTO;
import com.unilife.club.service.AnnonceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/annonces")
@RequiredArgsConstructor
public class AnnonceController {
    private final AnnonceService annonceService;

    @GetMapping
    public ResponseEntity<List<AnnonceDTO>> getAllAnnonces() {
        return ResponseEntity.ok(annonceService.getAllAnnonces());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AnnonceDTO> getAnnonceById(@PathVariable Long id) {
        return annonceService.getAnnonceById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search/findByClub_Id")
    public ResponseEntity<List<AnnonceDTO>> getAnnoncesByClubId(@RequestParam Long clubId) {
        return ResponseEntity.ok(annonceService.findByClubId(clubId));
    }

    @GetMapping("/search/findByActiveTrue")
    public ResponseEntity<List<AnnonceDTO>> getActiveAnnonces() {
        return ResponseEntity.ok(annonceService.findByActiveTrue());
    }

    @PostMapping
    public ResponseEntity<?> createAnnonce(@RequestBody AnnonceDTO annonceDTO) {
        try {
            AnnonceDTO createdAnnonce = annonceService.createAnnonce(annonceDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdAnnonce);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAnnonce(@PathVariable Long id, @RequestBody AnnonceDTO annonceDTO) {
        try {
            AnnonceDTO updatedAnnonce = annonceService.updateAnnonce(id, annonceDTO);
            return ResponseEntity.ok(updatedAnnonce);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAnnonce(@PathVariable Long id) {
        annonceService.deleteAnnonce(id);
        return ResponseEntity.noContent().build();
    }
}

