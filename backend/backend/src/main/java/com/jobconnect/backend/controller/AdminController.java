
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.UserRepository;
import com.jobconnect.backend.repository.JobRepository;
import com.jobconnect.backend.repository.ApplicationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public AdminController(
            UserRepository userRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository) {

        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
    }

    // Check whether the logged-in user is an admin
    private boolean isAdmin(Integer adminUserId) {

        if (adminUserId == null) {
            return false;
        }

        return userRepository.findById(adminUserId)
                .map(user -> "ADMIN".equals(user.getUserRole()))
                .orElse(false);
    }

    // Get Admin Dashboard Statistics
    @GetMapping("/dashboard/{adminUserId}")
    public ResponseEntity<?> getDashboard(
            @PathVariable Integer adminUserId) {

        if (!isAdmin(adminUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message",
                            "Access denied! Admin only."
                    ));
        }

        long totalUsers = userRepository.count();
        long totalJobs = jobRepository.count();
        long totalApplications = applicationRepository.count();

        Map<String, Object> dashboard = Map.of(
                "totalUsers", totalUsers,
                "totalJobs", totalJobs,
                "totalApplications", totalApplications
        );

        return ResponseEntity.ok(dashboard);
    }

    // Get all registered users
    @GetMapping("/users/{adminUserId}")
    public ResponseEntity<?> getAllUsers(
            @PathVariable Integer adminUserId) {

        if (!isAdmin(adminUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied! Admin only."));
        }

        return ResponseEntity.ok(userRepository.findAll());
    }

    // Get all jobs
    @GetMapping("/jobs/{adminUserId}")
    public ResponseEntity<?> getAllJobs(
            @PathVariable Integer adminUserId) {

        if (!isAdmin(adminUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied! Admin only."));
        }

        return ResponseEntity.ok(jobRepository.findAll());
    }

    // Get all applications
    @GetMapping("/applications/{adminUserId}")
    public ResponseEntity<?> getAllApplications(
            @PathVariable Integer adminUserId) {

        if (!isAdmin(adminUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied! Admin only."));
        }

        return ResponseEntity.ok(applicationRepository.findAll());
    }
}
