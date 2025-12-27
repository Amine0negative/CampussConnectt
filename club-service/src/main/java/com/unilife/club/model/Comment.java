package com.unilife.club.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "comments")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Comment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(length = 2000, nullable = false)
    private String contenu;
    
    @Column(name = "date_creation")
    private LocalDateTime dateCreation = LocalDateTime.now();
    
    @Column(name = "actif")
    private Boolean actif = true;
    
    @Column(name = "entity_type")
    private String entityType; // ANNOUNCEMENT, EVENT
    
    @Column(name = "entity_id")
    private Long entityId; // ID of the announcement or event
}

