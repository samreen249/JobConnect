
package com.jobconnect.backend.repository;

import com.jobconnect.backend.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository
        extends JpaRepository<Notification, Integer> {

    // Get all notifications belonging to a user
    List<Notification> findByUserIdOrderByCreatedAtDesc(
            Integer userId
    );

    // Count unread notifications
    long countByUserIdAndReadFalse(Integer userId);
}
