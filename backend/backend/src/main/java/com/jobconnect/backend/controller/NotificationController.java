
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.Notification;
import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.NotificationRepository;
import com.jobconnect.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    private Optional<User> getLoggedInUser(
            Authentication authentication) {

        return userRepository.findByEmail(authentication.getName());
    }

    // Get logged-in user's notifications
    @GetMapping("/my")
    public ResponseEntity<?> getMyNotifications(
            Authentication authentication) {

        Optional<User> userOptional =
                getLoggedInUser(authentication);

        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User not found!");
        }

        List<Notification> notifications =
                notificationRepository
                        .findByUserIdOrderByCreatedAtDesc(
                                userOptional.get().getUserId()
                        );

        return ResponseEntity.ok(notifications);
    }

    // Get unread notification count
    @GetMapping("/unread-count")
    public ResponseEntity<?> getUnreadCount(
            Authentication authentication) {

        Optional<User> userOptional =
                getLoggedInUser(authentication);

        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User not found!");
        }

        long count = notificationRepository
                .countByUserIdAndReadFalse(
                        userOptional.get().getUserId()
                );

        return ResponseEntity.ok(Map.of("unreadCount", count));
    }

    // Mark a notification as read
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<?> markAsRead(
            @PathVariable Integer notificationId,
            Authentication authentication) {

        Optional<User> userOptional =
                getLoggedInUser(authentication);

        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User not found!");
        }

        Optional<Notification> notificationOptional =
                notificationRepository.findById(notificationId);

        if (notificationOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Notification notification = notificationOptional.get();

        // Users can only update their own notifications
        if (!notification.getUserId().equals(
                userOptional.get().getUserId())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot update another user's notification!");
        }

        notification.setRead(true);

        return ResponseEntity.ok(
                notificationRepository.save(notification)
        );
    }
}
