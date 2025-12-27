package com.unilife.club.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AnnonceDTO {
    private Long id;
    private String titre;
    private String contenu;
    private LocalDateTime datePublication;
    private String auteur;
    private Boolean active;
    private Long clubId; // Simple ID instead of nested Club object
    
    // Optional: include club name for convenience
    private String clubNom;
    
    private Long creatorId;
    private String imageUrl;
}

