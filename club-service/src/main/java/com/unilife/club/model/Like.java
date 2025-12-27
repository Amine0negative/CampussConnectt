package com.unilife.club.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "likes", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "entity_type", "entity_id"})
})
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Like {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "entity_type", nullable = false, length = 50)
    private String entityType; // ANNOUNCEMENT, EVENT, CLUB, COMMENT
    
    @Column(name = "entity_id", nullable = false)
    private Long entityId;
    
    @Column(name = "date_liked")
    private LocalDateTime dateLiked = LocalDateTime.now();
}

