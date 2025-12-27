package com.unilife.club.repository;

import com.unilife.club.model.ClubRequest;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClubRequestRepository extends JpaRepository<ClubRequest, Long> {
    @EntityGraph(attributePaths = {"club"})
    @Query("SELECT cr FROM ClubRequest cr WHERE cr.userId = :userId AND cr.status = 'PENDING'")
    List<ClubRequest> findPendingRequestsByUserId(@Param("userId") Long userId);
    
    @EntityGraph(attributePaths = {"club"})
    @Query("SELECT cr FROM ClubRequest cr WHERE cr.club.id = :clubId AND cr.status = 'PENDING'")
    List<ClubRequest> findPendingRequestsByClubId(@Param("clubId") Long clubId);
    
    @EntityGraph(attributePaths = {"club"})
    @Query("SELECT cr FROM ClubRequest cr WHERE cr.userId = :userId AND cr.club.id = :clubId")
    Optional<ClubRequest> findByUserIdAndClubId(@Param("userId") Long userId, @Param("clubId") Long clubId);
    
    @EntityGraph(attributePaths = {"club"})
    @Query("SELECT cr FROM ClubRequest cr WHERE cr.userId = :userId")
    List<ClubRequest> findByUserId(@Param("userId") Long userId);
}

