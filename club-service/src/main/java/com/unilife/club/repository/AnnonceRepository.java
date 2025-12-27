package com.unilife.club.repository;

import com.unilife.club.model.Annonce;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnnonceRepository extends JpaRepository<Annonce, Long> {
    List<Annonce> findByClub_Id(Long clubId);
    List<Annonce> findByActiveTrue();
}

