
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "http://localhost:5173")
public class ProfileController {

    private final UserRepository userRepository;

    public ProfileController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<?> getProfile(
            Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first!"));
        }

        Optional<User> userOptional =
                userRepository.findByEmail(authentication.getName());

        if (userOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOptional.get();

        return ResponseEntity.ok(Map.of(
                "userId", user.getUserId(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "userRole", user.getUserRole(),
                "skills", user.getSkills() == null ? "" : user.getSkills(),
                "preferredLocation",
                user.getPreferredLocation() == null
                        ? "" : user.getPreferredLocation()
        ));
    }

    @PutMapping
    public ResponseEntity<?> updateProfile(
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first!"));
        }

        Optional<User> userOptional =
                userRepository.findByEmail(authentication.getName());

        if (userOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        String fullName = request.get("fullName");

        if (fullName == null || fullName.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Full name is required!"));
        }

        User user = userOptional.get();

        user.setFullName(fullName.trim());
        user.setSkills(request.getOrDefault("skills", "").trim());
        user.setPreferredLocation(
                request.getOrDefault("preferredLocation", "").trim()
        );

        User updatedUser = userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "Profile updated successfully!",
                "userId", updatedUser.getUserId(),
                "fullName", updatedUser.getFullName(),
                "email", updatedUser.getEmail(),
                "userRole", updatedUser.getUserRole(),
                "skills", updatedUser.getSkills() == null
                        ? "" : updatedUser.getSkills(),
                "preferredLocation",
                updatedUser.getPreferredLocation() == null
                        ? "" : updatedUser.getPreferredLocation()
        ));
    }
}
