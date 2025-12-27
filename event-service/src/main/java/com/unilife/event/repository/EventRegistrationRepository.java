package com.unilife.event.repository;

import com.unilife.event.model.EventRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Long> {
    List<EventRegistration> findByUserId(Long userId);
    List<EventRegistration> findByEvent_Id(Long eventId);
    List<EventRegistration> findByStatut(String statut);
    boolean existsByUserIdAndEvent_Id(Long userId, Long eventId);
}

