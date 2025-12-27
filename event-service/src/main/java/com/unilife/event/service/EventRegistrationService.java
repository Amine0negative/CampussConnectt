package com.unilife.event.service;

import com.unilife.event.model.Event;
import com.unilife.event.model.EventRegistration;
import com.unilife.event.repository.EventRegistrationRepository;
import com.unilife.event.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EventRegistrationService {
    private final EventRegistrationRepository eventRegistrationRepository;
    private final EventRepository eventRepository;
    
    @Transactional
    public EventRegistration registerForEvent(Long userId, Long eventId) {
        // Check if already registered
        if (eventRegistrationRepository.existsByUserIdAndEvent_Id(userId, eventId)) {
            throw new RuntimeException("User is already registered for this event");
        }
        
        // Get event and verify it exists
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found with id: " + eventId));
        
        // Check if event is active
        if (!event.getActif()) {
            throw new RuntimeException("Event is not active");
        }
        
        // Check capacity
        if (event.getCapaciteMax() != null) {
            long currentParticipants = eventRegistrationRepository.findByEvent_Id(eventId).stream()
                    .filter(er -> "REGISTERED".equals(er.getStatut()))
                    .count();
            if (currentParticipants >= event.getCapaciteMax()) {
                throw new RuntimeException("Event is at full capacity");
            }
        }
        
        // Create registration
        EventRegistration registration = new EventRegistration();
        registration.setUserId(userId);
        registration.setEvent(event);
        registration.setStatut("REGISTERED");
        registration.setPresent(false);
        
        EventRegistration savedRegistration = eventRegistrationRepository.save(registration);
        
        // Increment event participant count
        event.setNombreParticipants(event.getNombreParticipants() != null ? event.getNombreParticipants() + 1 : 1);
        eventRepository.save(event);
        
        return savedRegistration;
    }
    
    @Transactional
    public void cancelRegistration(Long registrationId) {
        EventRegistration registration = eventRegistrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found with id: " + registrationId));
        
        Event event = registration.getEvent();
        
        // Delete or mark as cancelled
        if ("REGISTERED".equals(registration.getStatut())) {
            eventRegistrationRepository.deleteById(registrationId);
            
            // Decrement event participant count
            if (event.getNombreParticipants() != null && event.getNombreParticipants() > 0) {
                event.setNombreParticipants(event.getNombreParticipants() - 1);
                eventRepository.save(event);
            }
        } else {
            registration.setStatut("CANCELLED");
            eventRegistrationRepository.save(registration);
        }
    }
    
    @Transactional
    public void cancelRegistrationByUserAndEvent(Long userId, Long eventId) {
        Optional<EventRegistration> registrationOpt = eventRegistrationRepository.findByUserId(userId).stream()
                .filter(er -> er.getEvent().getId().equals(eventId))
                .findFirst();
        
        if (registrationOpt.isPresent()) {
            cancelRegistration(registrationOpt.get().getId());
        } else {
            throw new RuntimeException("Registration not found for user and event");
        }
    }
    
    public List<EventRegistration> getUserRegistrations(Long userId) {
        return eventRegistrationRepository.findByUserId(userId);
    }
    
    public List<EventRegistration> getEventAttendees(Long eventId) {
        return eventRegistrationRepository.findByEvent_Id(eventId).stream()
                .filter(er -> "REGISTERED".equals(er.getStatut()) || "ATTENDED".equals(er.getStatut()))
                .toList();
    }
    
    public long getAttendeeCount(Long eventId) {
        return eventRegistrationRepository.findByEvent_Id(eventId).stream()
                .filter(er -> "REGISTERED".equals(er.getStatut()) || "ATTENDED".equals(er.getStatut()))
                .count();
    }
    
    @Transactional
    public EventRegistration markAsAttended(Long registrationId) {
        EventRegistration registration = eventRegistrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found with id: " + registrationId));
        
        registration.setStatut("ATTENDED");
        registration.setPresent(true);
        return eventRegistrationRepository.save(registration);
    }
}

