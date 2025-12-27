package com.unilife.user.service;

import com.unilife.user.model.Notification;
import com.unilife.user.model.User;
import com.unilife.user.repository.NotificationRepository;
import com.unilife.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final WebClient.Builder webClientBuilder;

    public Notification createNotification(Long userId, String titre, String message, String type) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitre(titre);
        notification.setMessage(message);
        notification.setType(type);

        Notification savedNotification = notificationRepository.save(notification);

        // Send notification via WebClient (async)
        sendNotificationAsync(user.getEmail(), titre, message);

        return savedNotification;
    }

    private void sendNotificationAsync(String email, String titre, String message) {
        WebClient webClient = webClientBuilder.build();
        
        // Example: Send to an external notification service
        // For now, we'll just log it
        webClient.post()
                .uri("http://127.0.0.1:8083/api/notifications/send") // Example external service
                .bodyValue(new NotificationRequest(email, titre, message))
                .retrieve()
                .bodyToMono(String.class)
                .doOnSuccess(response -> log.info("Notification sent successfully to {}: {}", email, response))
                .doOnError(error -> log.error("Failed to send notification to {}: {}", email, error.getMessage()))
                .onErrorResume(error -> {
                    // If external service is not available, just log
                    log.warn("External notification service unavailable, notification saved locally");
                    return Mono.empty();
                })
                .subscribe();
    }

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserId(userId);
    }

    public List<Notification> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndLuFalse(userId);
    }

    public Notification markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setLu(true);
        return notificationRepository.save(notification);
    }

    public void markAllAsRead(Long userId) {
        List<Notification> notifications = notificationRepository.findByUserIdAndLuFalse(userId);
        notifications.forEach(notification -> notification.setLu(true));
        notificationRepository.saveAll(notifications);
    }

    public void deleteNotification(Long notificationId) {
        if (!notificationRepository.existsById(notificationId)) {
            throw new RuntimeException("Notification not found");
        }
        notificationRepository.deleteById(notificationId);
    }

    // Inner class for notification request
    @lombok.Data
    @lombok.AllArgsConstructor
    private static class NotificationRequest {
        private String email;
        private String titre;
        private String message;
    }
}

