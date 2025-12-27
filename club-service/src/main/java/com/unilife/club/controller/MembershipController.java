package com.unilife.club.controller;

import com.unilife.club.model.Membership;
import com.unilife.club.service.MembershipService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/memberships")
@RequiredArgsConstructor
public class MembershipController {
    private final MembershipService membershipService;
    
    @PostMapping
    public ResponseEntity<?> joinClub(@RequestBody JoinClubRequest request) {
        try {
            Membership membership = membershipService.joinClub(request.getUserId(), request.getClubId());
            return ResponseEntity.status(HttpStatus.CREATED).body(membership);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> leaveClub(@PathVariable Long id) {
        try {
            membershipService.leaveClub(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping("/user/{userId}/club/{clubId}")
    public ResponseEntity<?> leaveClubByUserAndClub(@PathVariable Long userId, @PathVariable Long clubId) {
        try {
            membershipService.leaveClubByUserAndClub(userId, clubId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Membership>> getUserMemberships(@PathVariable Long userId) {
        return ResponseEntity.ok(membershipService.getUserMemberships(userId));
    }
    
    @GetMapping("/club/{clubId}")
    public ResponseEntity<List<Membership>> getClubMembers(@PathVariable Long clubId) {
        return ResponseEntity.ok(membershipService.getClubMembers(clubId));
    }
    
    @GetMapping("/count/club/{clubId}")
    public ResponseEntity<Map<String, Long>> getMemberCount(@PathVariable Long clubId) {
        long count = membershipService.getMemberCount(clubId);
        return ResponseEntity.ok(Map.of("count", count));
    }
    
    @PutMapping("/{id}/role")
    public ResponseEntity<?> updateMemberRole(@PathVariable Long id, @RequestBody UpdateRoleRequest request) {
        try {
            Membership membership = membershipService.updateMemberRole(id, request.getRole());
            return ResponseEntity.ok(membership);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @Data
    static class JoinClubRequest {
        private Long userId;
        private Long clubId;
    }
    
    @Data
    static class UpdateRoleRequest {
        private String role;
    }
}

