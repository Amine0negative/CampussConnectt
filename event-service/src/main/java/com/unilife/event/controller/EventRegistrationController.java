package com.unilife.event.controller;

import com.unilife.event.model.EventRegistration;
import com.unilife.event.service.EventRegistrationService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/event-registrations")
@RequiredArgsConstructor
public class EventRegistrationController {
    private final EventRegistrationService eventRegistrationService;
    
    @PostMapping
    public ResponseEntity<?> registerForEvent(@RequestBody RegisterEventRequest request) {
        try {
            EventRegistration registration = eventRegistrationService.registerForEvent(
                    request.getUserId(), request.getEventId());
            return ResponseEntity.status(HttpStatus.CREATED).body(registration);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelRegistration(@PathVariable Long id) {
        try {
            eventRegistrationService.cancelRegistration(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping("/user/{userId}/event/{eventId}")
    public ResponseEntity<?> cancelRegistrationByUserAndEvent(
            @PathVariable Long userId, @PathVariable Long eventId) {
        try {
            eventRegistrationService.cancelRegistrationByUserAndEvent(userId, eventId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<EventRegistration>> getUserRegistrations(@PathVariable Long userId) {
        return ResponseEntity.ok(eventRegistrationService.getUserRegistrations(userId));
    }
    
    @GetMapping("/event/{eventId}")
    public ResponseEntity<List<EventRegistration>> getEventAttendees(@PathVariable Long eventId) {
        return ResponseEntity.ok(eventRegistrationService.getEventAttendees(eventId));
    }
    
    @GetMapping("/count/event/{eventId}")
    public ResponseEntity<Map<String, Long>> getAttendeeCount(@PathVariable Long eventId) {
        long count = eventRegistrationService.getAttendeeCount(eventId);
        return ResponseEntity.ok(Map.of("count", count));
    }
    
    @PutMapping("/{id}/attend")
    public ResponseEntity<?> markAsAttended(@PathVariable Long id) {
        try {
            EventRegistration registration = eventRegistrationService.markAsAttended(id);
            return ResponseEntity.ok(registration);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @Data
    static class RegisterEventRequest {
        private Long userId;
        private Long eventId;
    }
}

