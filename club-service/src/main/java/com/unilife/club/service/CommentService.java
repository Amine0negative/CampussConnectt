package com.unilife.club.service;

import com.unilife.club.model.Comment;
import com.unilife.club.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentService {
    private final CommentRepository commentRepository;
    
    public Comment createComment(Long userId, String entityType, Long entityId, String contenu) {
        Comment comment = new Comment();
        comment.setUserId(userId);
        comment.setEntityType(entityType);
        comment.setEntityId(entityId);
        comment.setContenu(contenu);
        comment.setActif(true);
        
        return commentRepository.save(comment);
    }
    
    public List<Comment> getCommentsForEntity(String entityType, Long entityId) {
        return commentRepository.findByEntityTypeAndEntityId(entityType, entityId).stream()
                .filter(Comment::getActif)
                .toList();
    }
    
    public Comment updateComment(Long id, String contenu) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found with id: " + id));
        
        comment.setContenu(contenu);
        return commentRepository.save(comment);
    }
    
    public void deleteComment(Long id) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found with id: " + id));
        
        // Soft delete
        comment.setActif(false);
        commentRepository.save(comment);
    }
    
    public long getCommentCount(String entityType, Long entityId) {
        return commentRepository.findByEntityTypeAndEntityId(entityType, entityId).stream()
                .filter(Comment::getActif)
                .count();
    }
}

