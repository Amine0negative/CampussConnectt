package com.unilife.event.service;

import com.unilife.event.model.Club;
import com.unilife.event.model.Event;
import com.unilife.event.repository.EventRepository;
import feign.FeignException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EventService {
    private final EventRepository eventRepository;
    private final ClubServiceClient clubServiceClient;

    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public Optional<Event> getEventById(Long id) {
        return eventRepository.findById(id);
    }

    public List<Event> getEventsByClubId(Long clubId) {
        return eventRepository.findByClubId(clubId);
    }

    public List<Event> getActiveEvents() {
        return eventRepository.findByActifTrue();
    }

    public Event createEvent(Event event) {
        // Verify club exists using FeignClient
        if (event.getClubId() != null) {
            try {
                Club club = clubServiceClient.getClubById(event.getClubId());
                if (club == null || club.getId() == null) {
                    throw new RuntimeException("Club with id " + event.getClubId() + " not found");
                }
            } catch (FeignException.NotFound e) {
                throw new RuntimeException("Club with id " + event.getClubId() + " not found");
            } catch (FeignException e) {
                throw new RuntimeException("Error verifying club: " + e.getMessage());
            } catch (Exception e) {
                throw new RuntimeException("Error verifying club: " + e.getMessage());
            }
        }
        return eventRepository.save(event);
    }

    public Event updateEvent(Long id, Event event) {
        Event existingEvent = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found with id: " + id));
        
        existingEvent.setTitre(event.getTitre());
        existingEvent.setDescription(event.getDescription());
        existingEvent.setDateDebut(event.getDateDebut());
        existingEvent.setDateFin(event.getDateFin());
        existingEvent.setLieu(event.getLieu());
        existingEvent.setOrganisateur(event.getOrganisateur());
        existingEvent.setCapaciteMax(event.getCapaciteMax());
        existingEvent.setActif(event.getActif());
        existingEvent.setCreatorId(event.getCreatorId());
        existingEvent.setImageUrl(event.getImageUrl());
        existingEvent.setLatitude(event.getLatitude());
        existingEvent.setLongitude(event.getLongitude());
        
        return eventRepository.save(existingEvent);
    }

    public void deleteEvent(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new RuntimeException("Event not found with id: " + id);
        }
        eventRepository.deleteById(id);
    }
}

