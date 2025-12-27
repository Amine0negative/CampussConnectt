package com.unilife.event.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "events")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String titre;
    
    @Column(length = 2000)
    private String description;
    
    @Column(name = "date_debut")
    private LocalDateTime dateDebut;
    
    @Column(name = "date_fin")
    private LocalDateTime dateFin;
    
    @Column(name = "lieu")
    private String lieu;
    
    @Column(name = "club_id")
    private Long clubId;
    
    @Column(name = "organisateur")
    private String organisateur;
    
    @Column(name = "nombre_participants")
    private Integer nombreParticipants = 0;
    
    @Column(name = "capacite_max")
    private Integer capaciteMax;
    
    private Boolean actif = true;
    
    @Column(name = "creator_id")
    private Long creatorId;
    
    @Column(name = "image_url", columnDefinition = "LONGTEXT")
    private String imageUrl;
    
    @Column(name = "latitude")
    private Double latitude;
    
    @Column(name = "longitude")
    private Double longitude;
}

