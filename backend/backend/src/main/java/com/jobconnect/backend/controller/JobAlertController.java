
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.JobAlert;
import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.JobAlertRepository;
import com.jobconnect.backend.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/job-alerts")
@CrossOrigin(origins = "http://localhost:5173")
public class JobAlertController {

    private final JobAlertRepository jobAlertRepository;
    private final UserRepository userRepository;

    public JobAlertController(
            JobAlertRepository jobAlertRepository,
            UserRepository userRepository) {

        this.jobAlertRepository = jobAlertRepository;
        this.userRepository = userRepository;
    }

    // Create job alert
    @PostMapping("/{userId}")
    public ResponseEntity<?> createJobAlert(
            @PathVariable Integer userId,
            @RequestBody JobAlert jobAlert) {

        User user = userRepository.findById(userId).orElse(null);

        if (user == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "User not found!"));
        }

        jobAlert.setUser(user);
        jobAlert.setCreatedAt(LocalDateTime.now());

        JobAlert savedAlert = jobAlertRepository.save(jobAlert);

        return ResponseEntity.ok(savedAlert);
    }

    // Get all job alerts of a user
    @GetMapping("/{userId}")
    public List<JobAlert> getJobAlerts(
            @PathVariable Integer userId) {

        return jobAlertRepository.findByUserUserId(userId);
    }

    // Delete job alert
    @DeleteMapping("/{alertId}")
    public ResponseEntity<?> deleteJobAlert(
            @PathVariable Long alertId) {

        if (!jobAlertRepository.existsById(alertId)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Job alert not found!"));
        }

        jobAlertRepository.deleteById(alertId);

        return ResponseEntity.ok(
                Map.of("message", "Job alert deleted successfully!"));
    }
}
