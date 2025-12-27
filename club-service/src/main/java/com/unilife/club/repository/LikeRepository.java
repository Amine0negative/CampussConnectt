package com.unilife.club.repository;

import com.unilife.club.model.Like;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LikeRepository extends JpaRepository<Like, Long> {
    Optional<Like> findByUserIdAndEntityTypeAndEntityId(Long userId, String entityType, Long entityId);
    long countByEntityTypeAndEntityId(String entityType, Long entityId);
    List<Like> findByEntityTypeAndEntityId(String entityType, Long entityId);
    List<Like> findByUserId(Long userId);
}

