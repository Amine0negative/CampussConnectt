package com.unilife.club.service;

import com.unilife.club.dto.AnnonceDTO;
import com.unilife.club.model.Annonce;
import com.unilife.club.model.Club;
import com.unilife.club.repository.AnnonceRepository;
import com.unilife.club.repository.ClubRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnnonceService {
    private final AnnonceRepository annonceRepository;
    private final ClubRepository clubRepository;

    public List<AnnonceDTO> getAllAnnonces() {
        return annonceRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public Optional<AnnonceDTO> getAnnonceById(Long id) {
        return annonceRepository.findById(id)
                .map(this::toDTO);
    }

    public List<AnnonceDTO> findByClubId(Long clubId) {
        return annonceRepository.findByClub_Id(clubId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<AnnonceDTO> findByActiveTrue() {
        return annonceRepository.findByActiveTrue().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public AnnonceDTO createAnnonce(AnnonceDTO annonceDTO) {
        if (annonceDTO.getClubId() == null) {
            throw new RuntimeException("Club ID is required");
        }
        
        Club club = clubRepository.findById(annonceDTO.getClubId())
                .orElseThrow(() -> new RuntimeException("Club with ID " + annonceDTO.getClubId() + " does not exist"));
        
        Annonce annonce = new Annonce();
        annonce.setTitre(annonceDTO.getTitre());
        annonce.setContenu(annonceDTO.getContenu());
        annonce.setAuteur(annonceDTO.getAuteur());
        annonce.setClub(club);
        annonce.setActive(annonceDTO.getActive() != null ? annonceDTO.getActive() : true);
        annonce.setCreatorId(annonceDTO.getCreatorId());
        annonce.setImageUrl(annonceDTO.getImageUrl());
        
        Annonce saved = annonceRepository.save(annonce);
        return toDTO(saved);
    }

    @Transactional
    public AnnonceDTO updateAnnonce(Long id, AnnonceDTO annonceDTO) {
        Annonce existingAnnonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce with ID " + id + " does not exist"));
        
        existingAnnonce.setTitre(annonceDTO.getTitre());
        existingAnnonce.setContenu(annonceDTO.getContenu());
        existingAnnonce.setAuteur(annonceDTO.getAuteur());
        existingAnnonce.setCreatorId(annonceDTO.getCreatorId());
        existingAnnonce.setImageUrl(annonceDTO.getImageUrl());
        if (annonceDTO.getActive() != null) {
            existingAnnonce.setActive(annonceDTO.getActive());
        }
        
        // Update club if provided
        if (annonceDTO.getClubId() != null) {
            Club club = clubRepository.findById(annonceDTO.getClubId())
                    .orElseThrow(() -> new RuntimeException("Club with ID " + annonceDTO.getClubId() + " does not exist"));
            existingAnnonce.setClub(club);
        }
        
        Annonce saved = annonceRepository.save(existingAnnonce);
        return toDTO(saved);
    }

    @Transactional
    public void deleteAnnonce(Long id) {
        annonceRepository.deleteById(id);
    }
    
    private AnnonceDTO toDTO(Annonce annonce) {
        AnnonceDTO dto = new AnnonceDTO();
        dto.setId(annonce.getId());
        dto.setTitre(annonce.getTitre());
        dto.setContenu(annonce.getContenu());
        dto.setDatePublication(annonce.getDatePublication());
        dto.setAuteur(annonce.getAuteur());
        dto.setActive(annonce.getActive());
        dto.setCreatorId(annonce.getCreatorId());
        dto.setImageUrl(annonce.getImageUrl());
        if (annonce.getClub() != null) {
            dto.setClubId(annonce.getClub().getId());
            dto.setClubNom(annonce.getClub().getNom());
        }
        return dto;
    }
}

