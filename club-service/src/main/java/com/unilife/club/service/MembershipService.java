package com.unilife.club.service;

import com.unilife.club.model.Club;
import com.unilife.club.model.Membership;
import com.unilife.club.repository.ClubRepository;
import com.unilife.club.repository.MembershipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MembershipService {
    private final MembershipRepository membershipRepository;
    private final ClubRepository clubRepository;
    
    @Transactional
    public Membership joinClub(Long userId, Long clubId) {
        // Check if membership already exists
        if (membershipRepository.existsByUserIdAndClub_Id(userId, clubId)) {
            throw new RuntimeException("User is already a member of this club");
        }
        
        // Get club and verify it exists
        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new RuntimeException("Club not found with id: " + clubId));
        
        // Create membership
        Membership membership = new Membership();
        membership.setUserId(userId);
        membership.setClub(club);
        membership.setStatut("ACTIVE");
        membership.setRole("MEMBER");
        
        Membership savedMembership = membershipRepository.save(membership);
        
        // Increment club member count
        club.setNombreMembres(club.getNombreMembres() != null ? club.getNombreMembres() + 1 : 1);
        clubRepository.save(club);
        
        return savedMembership;
    }
    
    @Transactional
    public void leaveClub(Long membershipId) {
        Membership membership = membershipRepository.findById(membershipId)
                .orElseThrow(() -> new RuntimeException("Membership not found with id: " + membershipId));
        
        Club club = membership.getClub();
        
        // Delete membership
        membershipRepository.deleteById(membershipId);
        
        // Decrement club member count
        if (club.getNombreMembres() != null && club.getNombreMembres() > 0) {
            club.setNombreMembres(club.getNombreMembres() - 1);
            clubRepository.save(club);
        }
    }
    
    @Transactional
    public void leaveClubByUserAndClub(Long userId, Long clubId) {
        Optional<Membership> membershipOpt = membershipRepository.findByUserId(userId).stream()
                .filter(m -> m.getClub().getId().equals(clubId))
                .findFirst();
        
        if (membershipOpt.isPresent()) {
            leaveClub(membershipOpt.get().getId());
        } else {
            throw new RuntimeException("Membership not found for user and club");
        }
    }
    
    public List<Membership> getUserMemberships(Long userId) {
        return membershipRepository.findByUserId(userId);
    }
    
    public List<Membership> getClubMembers(Long clubId) {
        return membershipRepository.findByClub_Id(clubId);
    }
    
    public long getMemberCount(Long clubId) {
        return membershipRepository.findByClub_Id(clubId).stream()
                .filter(m -> "ACTIVE".equals(m.getStatut()))
                .count();
    }
    
    @Transactional
    public Membership updateMemberRole(Long membershipId, String role) {
        Membership membership = membershipRepository.findById(membershipId)
                .orElseThrow(() -> new RuntimeException("Membership not found with id: " + membershipId));
        
        membership.setRole(role);
        return membershipRepository.save(membership);
    }
}

