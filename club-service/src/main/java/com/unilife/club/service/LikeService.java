package com.unilife.club.service;

import com.unilife.club.model.Like;
import com.unilife.club.repository.LikeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LikeService {
    private final LikeRepository likeRepository;
    
    @Transactional
    public Like likeEntity(Long userId, String entityType, Long entityId) {
        // Check if already liked
        Optional<Like> existingLike = likeRepository.findByUserIdAndEntityTypeAndEntityId(
                userId, entityType, entityId);
        
        if (existingLike.isPresent()) {
            return existingLike.get(); // Already liked
        }
        
        // Create new like
        Like like = new Like();
        like.setUserId(userId);
        like.setEntityType(entityType);
        like.setEntityId(entityId);
        
        return likeRepository.save(like);
    }
    
    @Transactional
    public void unlikeEntity(Long userId, String entityType, Long entityId) {
        Optional<Like> likeOpt = likeRepository.findByUserIdAndEntityTypeAndEntityId(
                userId, entityType, entityId);
        
        if (likeOpt.isPresent()) {
            likeRepository.deleteById(likeOpt.get().getId());
        } else {
            throw new RuntimeException("Like not found");
        }
    }
    
    public List<Like> getLikesForEntity(String entityType, Long entityId) {
        return likeRepository.findByEntityTypeAndEntityId(entityType, entityId);
    }
    
    public long getLikeCount(String entityType, Long entityId) {
        return likeRepository.countByEntityTypeAndEntityId(entityType, entityId);
    }
    
    public boolean checkIfLiked(Long userId, String entityType, Long entityId) {
        return likeRepository.findByUserIdAndEntityTypeAndEntityId(userId, entityType, entityId)
                .isPresent();
    }
}

