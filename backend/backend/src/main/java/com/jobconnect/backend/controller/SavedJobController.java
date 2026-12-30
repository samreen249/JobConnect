
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.Job;
import com.jobconnect.backend.model.SavedJob;
import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.JobRepository;
import com.jobconnect.backend.repository.SavedJobRepository;
import com.jobconnect.backend.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/saved-jobs")
@CrossOrigin(origins = "http://localhost:5173")
public class SavedJobController {

    private final SavedJobRepository savedJobRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;

    public SavedJobController(
            SavedJobRepository savedJobRepository,
            UserRepository userRepository,
            JobRepository jobRepository
    ) {
        this.savedJobRepository = savedJobRepository;
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
    }

    // Save a job
    @PostMapping("/{userId}/{jobId}")
    public ResponseEntity<?> saveJob(
            @PathVariable Integer userId,
            @PathVariable Integer jobId
    ) {

        if (savedJobRepository
                .existsByUser_UserIdAndJob_JobId(userId, jobId)) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Job already saved!")
            );
        }

        User user = userRepository.findById(userId)
                .orElse(null);

        if (user == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "User not found!")
            );
        }

        Job job = jobRepository.findById(jobId)
                .orElse(null);

        if (job == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Job not found!")
            );
        }

        SavedJob savedJob = new SavedJob();
        savedJob.setUser(user);
        savedJob.setJob(job);

        SavedJob saved = savedJobRepository.saveAndFlush(savedJob);
        return ResponseEntity.ok(
                Map.of("message", "Job saved successfully!")
        );
    }

    // Get all saved jobs of a user
    @GetMapping("/{userId}")
    public List<SavedJob> getSavedJobs(
            @PathVariable Integer userId
    ) {
        return savedJobRepository
                .findByUser_UserId(userId);
    }

    // Remove a saved job
    @DeleteMapping("/{userId}/{jobId}")
    public ResponseEntity<?> removeSavedJob(
            @PathVariable Integer userId,
            @PathVariable Integer jobId
    ) {

        SavedJob savedJob = savedJobRepository
                .findByUser_UserIdAndJob_JobId(userId, jobId)
                .orElse(null);

        if (savedJob == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Saved job not found!")
            );
        }

        savedJobRepository.delete(savedJob);

        return ResponseEntity.ok(
                Map.of("message", "Saved job removed successfully!")
        );
    }
}
