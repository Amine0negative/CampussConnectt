package com.unilife.club.controller;

import com.unilife.club.model.Comment;
import com.unilife.club.service.CommentService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {
    private final CommentService commentService;
    
    @PostMapping
    public ResponseEntity<?> createComment(@RequestBody CreateCommentRequest request) {
        try {
            Comment comment = commentService.createComment(
                    request.getUserId(),
                    request.getEntityType(),
                    request.getEntityId(),
                    request.getContenu()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(comment);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/entity/{entityType}/{entityId}")
    public ResponseEntity<List<Comment>> getCommentsForEntity(
            @PathVariable String entityType, @PathVariable Long entityId) {
        return ResponseEntity.ok(commentService.getCommentsForEntity(entityType, entityId));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateComment(@PathVariable Long id, @RequestBody UpdateCommentRequest request) {
        try {
            Comment comment = commentService.updateComment(id, request.getContenu());
            return ResponseEntity.ok(comment);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id) {
        try {
            commentService.deleteComment(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/count/{entityType}/{entityId}")
    public ResponseEntity<Map<String, Long>> getCommentCount(
            @PathVariable String entityType, @PathVariable Long entityId) {
        long count = commentService.getCommentCount(entityType, entityId);
        return ResponseEntity.ok(Map.of("count", count));
    }
    
    @Data
    static class CreateCommentRequest {
        private Long userId;
        private String entityType; // ANNOUNCEMENT, EVENT
        private Long entityId;
        private String contenu;
    }
    
    @Data
    static class UpdateCommentRequest {
        private String contenu;
    }
}

