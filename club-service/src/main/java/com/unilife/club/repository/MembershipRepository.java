package com.unilife.club.repository;

import com.unilife.club.model.Membership;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MembershipRepository extends JpaRepository<Membership, Long> {
    @EntityGraph(attributePaths = {"club"})
    @Query("SELECT m FROM Membership m WHERE m.userId = :userId")
    List<Membership> findByUserId(@Param("userId") Long userId);
    
    @EntityGraph(attributePaths = {"club"})
    @Query("SELECT m FROM Membership m WHERE m.club.id = :clubId")
    List<Membership> findByClub_Id(@Param("clubId") Long clubId);
    
    List<Membership> findByStatut(String statut);
    boolean existsByUserIdAndClub_Id(Long userId, Long clubId);
}

