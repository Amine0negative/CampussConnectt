package com.unilife.club.service;

import com.unilife.club.model.Club;
import com.unilife.club.repository.ClubRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ClubService {
    private final ClubRepository clubRepository;

    public List<Club> getAllClubs() {
        return clubRepository.findAll();
    }

    public List<Club> getAllClubs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return clubRepository.findAll(pageable).getContent();
    }

    public Optional<Club> getClubById(Long id) {
        return clubRepository.findById(id);
    }

    public List<Club> findByCategorie(String categorie) {
        return clubRepository.findByCategorie(categorie);
    }

    public List<Club> findByNomContainingIgnoreCase(String nom) {
        return clubRepository.findByNomContainingIgnoreCase(nom);
    }

    @Transactional
    public Club createClub(Club club) {
        if (club.getNombreMembres() == null) {
            club.setNombreMembres(0);
        }
        return clubRepository.save(club);
    }

    @Transactional
    public Optional<Club> updateClub(Long id, Club club) {
        return clubRepository.findById(id)
                .map(existingClub -> {
                    existingClub.setNom(club.getNom());
                    existingClub.setDescription(club.getDescription());
                    existingClub.setResponsable(club.getResponsable());
                    existingClub.setEmail(club.getEmail());
                    existingClub.setTelephone(club.getTelephone());
                    existingClub.setCategorie(club.getCategorie());
                    existingClub.setCreatorId(club.getCreatorId());
                    existingClub.setImageUrl(club.getImageUrl());
                    existingClub.setLatitude(club.getLatitude());
                    existingClub.setLongitude(club.getLongitude());
                    if (club.getNombreMembres() != null) {
                        existingClub.setNombreMembres(club.getNombreMembres());
                    }
                    return clubRepository.save(existingClub);
                });
    }

    @Transactional
    public void deleteClub(Long id) {
        clubRepository.deleteById(id);
    }
}

