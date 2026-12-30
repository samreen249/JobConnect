
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.Application;
import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.ApplicationRepository;
import com.jobconnect.backend.repository.UserRepository;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/resumes")
@CrossOrigin(origins = "http://localhost:5173")
public class ResumeController {

    private final Path uploadDirectory =
            Paths.get("uploads").toAbsolutePath().normalize();

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public ResumeController(
            ApplicationRepository applicationRepository,
            UserRepository userRepository) {

        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    // Upload resume
    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login to upload your resume!");
        }

        boolean allowedRole = authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_JOB_SEEKER")
                        || authority.getAuthority().equals("ROLE_ADMIN"));

        if (!allowedRole) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You are not allowed to upload resumes!");
        }

        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("Please select a resume!");
            }

            String originalFilename = file.getOriginalFilename();

            if (originalFilename == null ||
                    !originalFilename.toLowerCase().endsWith(".pdf")) {
                return ResponseEntity.badRequest()
                        .body("Only PDF files are allowed!");
            }

            Files.createDirectories(uploadDirectory);

            String fileName = UUID.randomUUID() + ".pdf";

            Path filePath = uploadDirectory.resolve(fileName).normalize();

            if (!filePath.getParent().equals(uploadDirectory)) {
                return ResponseEntity.badRequest().build();
            }

            file.transferTo(filePath);

            return ResponseEntity.ok("uploads/" + fileName);

        } catch (IOException e) {
            e.printStackTrace();

            return ResponseEntity.internalServerError()
                    .body("Resume upload failed!");
        }
    }

    // View resume
    @GetMapping("/view/{fileName}")
    public ResponseEntity<Resource> viewResume(
            @PathVariable String fileName,
            Authentication authentication) {

        return getResume(fileName, false, authentication);
    }

    // Download resume
    @GetMapping("/download/{fileName}")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable String fileName,
            Authentication authentication) {

        return getResume(fileName, true, authentication);
    }

    // Common method for viewing and downloading
    private ResponseEntity<Resource> getResume(
            String fileName,
            boolean download,
            Authentication authentication) {

        try {
            if (authentication == null ||
                    !authentication.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            if (!fileName.toLowerCase().endsWith(".pdf")) {
                return ResponseEntity.badRequest().build();
            }

            UUID.fromString(fileName.replace(".pdf", ""));

            Path filePath = uploadDirectory.resolve(fileName).normalize();

            if (!filePath.getParent().equals(uploadDirectory)) {
                return ResponseEntity.badRequest().build();
            }

            // Check whether resume belongs to an application
            String resumePath = "uploads/" + fileName;

            Optional<Application> applicationOptional =
                    applicationRepository.findByResumePath(resumePath);

            if (applicationOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Application application = applicationOptional.get();

            // Check Admin role
            boolean isAdmin = authentication.getAuthorities().stream()
                    .anyMatch(authority ->
                            authority.getAuthority().equals("ROLE_ADMIN"));

            if (!isAdmin) {

                Optional<User> userOptional =
                        userRepository.findByEmail(authentication.getName());

                if (userOptional.isEmpty()) {
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                            .build();
                }

                Integer loggedInUserId =
                        userOptional.get().getUserId();

                if (!loggedInUserId.equals(application.getUserId())) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .build();
                }
            }

            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }

            String disposition = download ? "attachment" : "inline";

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            disposition + "; filename=\"" + fileName + "\""
                    )
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
