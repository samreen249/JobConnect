
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.Application;
import com.jobconnect.backend.model.Notification;
import com.jobconnect.backend.model.User;

import com.jobconnect.backend.repository.ApplicationRepository;
import com.jobconnect.backend.repository.NotificationRepository;
import com.jobconnect.backend.repository.UserRepository;
import com.jobconnect.backend.service.EmailService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class ApplicationController {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    public ApplicationController(
            ApplicationRepository applicationRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository,
            EmailService emailService) {

        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.emailService = emailService;
    }

    // Check whether the logged-in user is an Admin
    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));
    }

    // Get the logged-in user from JWT email
    private Optional<User> getLoggedInUser(
            Authentication authentication) {
        return userRepository.findByEmail(authentication.getName());
    }

    // Apply for a job
    @PostMapping
    public ResponseEntity<?> applyForJob(
            @RequestBody Application application,
            Authentication authentication) {

        Optional<User> userOptional = getLoggedInUser(authentication);

        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User not found!");
        }

        User user = userOptional.get();
        application.setUserId(user.getUserId());

        boolean alreadyApplied =
                applicationRepository.existsByUserIdAndJobId(
                        application.getUserId(),
                        application.getJobId());

        if (alreadyApplied) {
            return ResponseEntity.badRequest()
                    .body("You have already applied for this job!");
        }

        Application savedApplication =
                applicationRepository.save(application);

        return ResponseEntity.ok(savedApplication);
    }

    // Admin: Get all applications
    @GetMapping
    public ResponseEntity<?> getAllApplications(
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only Admin can view all applications!");
        }

        return ResponseEntity.ok(applicationRepository.findAll());
    }

    // Get applications belonging to a user
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getApplicationsByUserId(
            @PathVariable Integer userId,
            Authentication authentication) {

        Optional<User> userOptional = getLoggedInUser(authentication);

        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User not found!");
        }

        User user = userOptional.get();

        if (!isAdmin(authentication)
                && !user.getUserId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot view another user's applications!");
        }

        return ResponseEntity.ok(
                applicationRepository.findByUserId(userId));
    }

    // Update resume
    @PutMapping("/{applicationId}/resume")
    public ResponseEntity<?> updateApplicationResume(
            @PathVariable Integer applicationId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        Optional<User> userOptional = getLoggedInUser(authentication);

        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User not found!");
        }

        User user = userOptional.get();

        Optional<Application> applicationOptional =
                applicationRepository.findById(applicationId);

        if (applicationOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Application application = applicationOptional.get();

        if (!isAdmin(authentication)
                && !user.getUserId().equals(application.getUserId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot update another user's resume!");
        }

        String resumePath = request.get("resumePath");

        if (resumePath == null || resumePath.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Resume path is required!");
        }

        application.setResumePath(resumePath);

        return ResponseEntity.ok(
                applicationRepository.save(application));
    }

    // Admin: Update application status
    @PutMapping("/{applicationId}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable Integer applicationId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only Admin can update application status!");
        }

        Optional<Application> applicationOptional =
                applicationRepository.findById(applicationId);

        if (applicationOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Application application = applicationOptional.get();

        String status = request.get("applicationStatus");

        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Application status is required!");
        }

        status = status.trim().toUpperCase();

        if (!status.equals("PENDING")
                && !status.equals("ACCEPTED")
                && !status.equals("REJECTED")) {
            return ResponseEntity.badRequest()
                    .body("Invalid status! Use Pending, Accepted, or Rejected.");
        }

        String oldStatus = application.getApplicationStatus();

        boolean statusChanged = oldStatus == null
                || !oldStatus.trim().equalsIgnoreCase(status);

        application.setApplicationStatus(status);

        Application updatedApplication =
                applicationRepository.save(application);

        if (statusChanged) {

            // 1. Create in-app notification
            Notification notification = new Notification();
            notification.setUserId(application.getUserId());
            notification.setMessage(
                    "Your application for Job ID "
                    + application.getJobId()
                    + " has been updated to "
                    + status + "."
            );
            notification.setRead(false);

            notificationRepository.save(notification);

            // 2. Send email notification
            Optional<User> applicantOptional =
                    userRepository.findById(application.getUserId());

            if (applicantOptional.isPresent()) {
                User applicant = applicantOptional.get();

                try {
                    emailService.sendApplicationStatusEmail(
                            applicant.getEmail(),
                            String.valueOf(application.getJobId()),
                            status
                    );
                } catch (Exception exception) {
                    System.err.println(
                            "Email sending failed: "
                            + exception.getMessage()
                    );
                }
            }
        }

        return ResponseEntity.ok(updatedApplication);
    }
}
