package com.unilife.club.controller;

import com.unilife.club.model.ClubRequest;
import com.unilife.club.service.ClubRequestService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/club-requests")
@RequiredArgsConstructor
public class ClubRequestController {
    private final ClubRequestService clubRequestService;
    
    @PostMapping
    public ResponseEntity<?> createRequest(@RequestBody CreateRequestRequest request) {
        try {
            ClubRequest clubRequest = clubRequestService.createRequest(request.getUserId(), request.getClubId());
            return ResponseEntity.status(HttpStatus.CREATED).body(clubRequest);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @PutMapping("/{id}/accept")
    public ResponseEntity<?> acceptRequest(@PathVariable Long id) {
        try {
            ClubRequest request = clubRequestService.acceptRequest(id);
            return ResponseEntity.ok(request);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @PutMapping("/{id}/reject")
    public ResponseEntity<?> rejectRequest(@PathVariable Long id) {
        try {
            ClubRequest request = clubRequestService.rejectRequest(id);
            return ResponseEntity.ok(request);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/user/{userId}/pending")
    public ResponseEntity<List<ClubRequest>> getPendingRequestsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(clubRequestService.getPendingRequestsByUserId(userId));
    }
    
    @GetMapping("/club/{clubId}/pending")
    public ResponseEntity<List<ClubRequest>> getPendingRequestsByClubId(@PathVariable Long clubId) {
        return ResponseEntity.ok(clubRequestService.getPendingRequestsByClubId(clubId));
    }
    
    @GetMapping("/user/{userId}/club/{clubId}")
    public ResponseEntity<?> getRequestByUserAndClub(@PathVariable Long userId, @PathVariable Long clubId) {
        Optional<ClubRequest> request = clubRequestService.getRequestByUserIdAndClubId(userId, clubId);
        if (request.isPresent()) {
            return ResponseEntity.ok(request.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Data
    static class CreateRequestRequest {
        private Long userId;
        private Long clubId;
    }
}

