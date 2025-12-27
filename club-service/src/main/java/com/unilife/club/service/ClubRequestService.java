package com.unilife.club.service;

import com.unilife.club.model.Club;
import com.unilife.club.model.ClubRequest;
import com.unilife.club.model.Membership;
import com.unilife.club.repository.ClubRepository;
import com.unilife.club.repository.ClubRequestRepository;
import com.unilife.club.repository.MembershipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ClubRequestService {
    private final ClubRequestRepository clubRequestRepository;
    private final ClubRepository clubRepository;
    private final MembershipRepository membershipRepository;
    
    @Transactional
    public ClubRequest createRequest(Long userId, Long clubId) {
        // Check if request already exists
        Optional<ClubRequest> existingRequest = clubRequestRepository.findByUserIdAndClubId(userId, clubId);
        if (existingRequest.isPresent()) {
            ClubRequest request = existingRequest.get();
            if ("PENDING".equals(request.getStatus())) {
                throw new RuntimeException("You already have a pending request for this club");
            }
            if ("ACCEPTED".equals(request.getStatus())) {
                throw new RuntimeException("You are already a member of this club");
            }
            // If rejected, create a new request
        }
        
        // Check if already a member
        if (membershipRepository.existsByUserIdAndClub_Id(userId, clubId)) {
            throw new RuntimeException("You are already a member of this club");
        }
        
        // Get club and verify it exists
        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new RuntimeException("Club not found with id: " + clubId));
        
        // Create request
        ClubRequest request = new ClubRequest();
        request.setUserId(userId);
        request.setClub(club);
        request.setStatus("PENDING");
        request.setDateRequested(LocalDateTime.now());
        
        return clubRequestRepository.save(request);
    }
    
    @Transactional
    public ClubRequest acceptRequest(Long requestId) {
        ClubRequest request = clubRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException("Request is not pending");
        }
        
        // Check if membership already exists
        if (membershipRepository.existsByUserIdAndClub_Id(request.getUserId(), request.getClub().getId())) {
            throw new RuntimeException("User is already a member of this club");
        }
        
        // Create membership
        Membership membership = new Membership();
        membership.setUserId(request.getUserId());
        membership.setClub(request.getClub());
        membership.setStatut("ACTIVE");
        membership.setRole("MEMBER");
        membershipRepository.save(membership);
        
        // Update club member count
        Club club = request.getClub();
        club.setNombreMembres(club.getNombreMembres() != null ? club.getNombreMembres() + 1 : 1);
        clubRepository.save(club);
        
        // Update request status
        request.setStatus("ACCEPTED");
        request.setDateResponded(LocalDateTime.now());
        
        return clubRequestRepository.save(request);
    }
    
    @Transactional
    public ClubRequest rejectRequest(Long requestId) {
        ClubRequest request = clubRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException("Request is not pending");
        }
        
        request.setStatus("REJECTED");
        request.setDateResponded(LocalDateTime.now());
        
        return clubRequestRepository.save(request);
    }
    
    public List<ClubRequest> getPendingRequestsByUserId(Long userId) {
        return clubRequestRepository.findPendingRequestsByUserId(userId);
    }
    
    public List<ClubRequest> getPendingRequestsByClubId(Long clubId) {
        return clubRequestRepository.findPendingRequestsByClubId(clubId);
    }
    
    public Optional<ClubRequest> getRequestByUserIdAndClubId(Long userId, Long clubId) {
        return clubRequestRepository.findByUserIdAndClubId(userId, clubId);
    }
}

