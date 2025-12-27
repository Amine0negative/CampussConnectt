package com.unilife.club.repository;

import com.unilife.club.model.Club;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClubRepository extends JpaRepository<Club, Long> {
    List<Club> findByCategorie(String categorie);
    List<Club> findByNomContainingIgnoreCase(String nom);
}

