package com.unilife.club.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "annonces")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Annonce {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String titre;
    
    @Column(length = 2000)
    private String contenu;
    
    @Column(name = "date_publication")
    private LocalDateTime datePublication = LocalDateTime.now();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "club_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "annonces"})
    private Club club;
    
    private String auteur;
    
    private Boolean active = true;
    
    @Column(name = "creator_id")
    private Long creatorId;
    
    @Column(name = "image_url", columnDefinition = "LONGTEXT")
    private String imageUrl;
}

