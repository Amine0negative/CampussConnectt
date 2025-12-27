package com.unilife.club.controller;

import com.unilife.club.model.Like;
import com.unilife.club.service.LikeService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/likes")
@RequiredArgsConstructor
public class LikeController {
    private final LikeService likeService;
    
    @PostMapping
    public ResponseEntity<?> likeEntity(@RequestBody LikeRequest request) {
        try {
            Like like = likeService.likeEntity(
                    request.getUserId(),
                    request.getEntityType(),
                    request.getEntityId()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(like);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping
    public ResponseEntity<?> unlikeEntity(@RequestParam Long userId,
                                          @RequestParam String entityType,
                                          @RequestParam Long entityId) {
        try {
            likeService.unlikeEntity(userId, entityType, entityId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/entity/{entityType}/{entityId}")
    public ResponseEntity<List<Like>> getLikesForEntity(
            @PathVariable String entityType, @PathVariable Long entityId) {
        return ResponseEntity.ok(likeService.getLikesForEntity(entityType, entityId));
    }
    
    @GetMapping("/count/{entityType}/{entityId}")
    public ResponseEntity<Map<String, Long>> getLikeCount(
            @PathVariable String entityType, @PathVariable Long entityId) {
        long count = likeService.getLikeCount(entityType, entityId);
        return ResponseEntity.ok(Map.of("count", count));
    }
    
    @GetMapping("/user/{userId}/check")
    public ResponseEntity<Map<String, Boolean>> checkIfLiked(
            @PathVariable Long userId,
            @RequestParam String entityType,
            @RequestParam Long entityId) {
        boolean liked = likeService.checkIfLiked(userId, entityType, entityId);
        return ResponseEntity.ok(Map.of("liked", liked));
    }
    
    @Data
    static class LikeRequest {
        private Long userId;
        private String entityType;
        private Long entityId;
    }
}

