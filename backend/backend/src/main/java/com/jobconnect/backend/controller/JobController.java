
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.Job;
import com.jobconnect.backend.repository.JobRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "http://localhost:5173")
public class JobController {

    private final JobRepository jobRepository;

    public JobController(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    // 1. GET - Retrieve all jobs
    @GetMapping
    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    // 2. GET - Retrieve one job by ID
    @GetMapping("/{id}")
    public ResponseEntity<Job> getJobById(
            @PathVariable Integer id) {

        return jobRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 3. POST - Add a new job
    @PostMapping
    public Job addJob(@RequestBody Job job) {
        return jobRepository.save(job);
    }

    // 4. PUT - Update an existing job
    @PutMapping("/{id}")
    public ResponseEntity<Job> updateJob(
            @PathVariable Integer id,
            @RequestBody Job updatedJob) {

        return jobRepository.findById(id)
                .map(existingJob -> {

                    existingJob.setJobTitle(updatedJob.getJobTitle());
                    existingJob.setCompanyName(updatedJob.getCompanyName());
                    existingJob.setLocation(updatedJob.getLocation());
                    existingJob.setJobType(updatedJob.getJobType());
                    existingJob.setDescription(updatedJob.getDescription());
                    existingJob.setSalary(updatedJob.getSalary());
                    existingJob.setRequiredSkills(updatedJob.getRequiredSkills());
                    existingJob.setPostedBy(updatedJob.getPostedBy());

                    Job savedJob = jobRepository.save(existingJob);

                    return ResponseEntity.ok(savedJob);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 5. DELETE - Delete an existing job
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(
            @PathVariable Integer id) {

        if (!jobRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        try {

            jobRepository.deleteById(id);

            return ResponseEntity.noContent().build();

        } catch (DataIntegrityViolationException e) {

            return ResponseEntity
                    .status(409)
                    .body(Map.of(
                            "message",
                            "Cannot delete this job because applications are linked to it."
                    ));
        }
    }
}
