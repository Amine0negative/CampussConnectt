package com.unilife.club.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "memberships")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Membership {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "club_id", nullable = false)
    private Club club;
    
    @Column(name = "date_adhesion")
    private LocalDateTime dateAdhesion = LocalDateTime.now();
    
    @Column(name = "statut")
    private String statut = "ACTIVE"; // ACTIVE, INACTIVE, SUSPENDED
    
    @Column(name = "role")
    private String role = "MEMBER"; // MEMBER, ADMIN, PRESIDENT
}

