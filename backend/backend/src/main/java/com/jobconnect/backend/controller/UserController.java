
package com.jobconnect.backend.controller;

import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.UserRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // GET - View all registered users
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {

        List<Map<String, Object>> users =
                userRepository.findAll()
                        .stream()
                        .map(user -> Map.<String, Object>of(
                                "userId", user.getUserId(),
                                "fullName", user.getFullName(),
                                "email", user.getEmail(),
                                "userRole", user.getUserRole()
                        ))
                        .toList();

        return ResponseEntity.ok(users);
    }

    // PUT - Update a user's role
    @PutMapping("/{userId}/role")
    public ResponseEntity<?> updateUserRole(
            @PathVariable Integer userId,
            @RequestBody Map<String, String> request) {

        String newRole = request.get("userRole");

        if (newRole == null ||
                (!newRole.equals("ADMIN") &&
                 !newRole.equals("JOB_SEEKER"))) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Role must be ADMIN or JOB_SEEKER."
                    ));
        }

        Optional<User> optionalUser =
                userRepository.findById(userId);

        if (optionalUser.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(Map.of(
                            "message",
                            "User not found."
                    ));
        }

        User user = optionalUser.get();

        user.setUserRole(newRole);

        User updatedUser = userRepository.save(user);

        return ResponseEntity.ok(
                Map.of(
                        "message", "User role updated successfully.",
                        "userId", updatedUser.getUserId(),
                        "fullName", updatedUser.getFullName(),
                        "email", updatedUser.getEmail(),
                        "userRole", updatedUser.getUserRole()
                )
        );
    }

    // DELETE - Delete a registered user
    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Integer userId,
            Authentication authentication) {

        Optional<User> optionalUser =
                userRepository.findById(userId);

        if (optionalUser.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(Map.of(
                            "message", "User not found."
                    ));
        }

        User user = optionalUser.get();

        // Prevent Admin from deleting their own account
        if (user.getEmail().equals(authentication.getName())) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "You cannot delete your own account."
                    ));
        }

        try {

            userRepository.delete(user);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "User deleted successfully.",
                            "userId",
                            userId
                    )
            );

        } catch (DataIntegrityViolationException exception) {

            return ResponseEntity.status(409)
                    .body(Map.of(
                            "message",
                            "Cannot delete this user because related records exist."
                    ));
        }
    }
}
