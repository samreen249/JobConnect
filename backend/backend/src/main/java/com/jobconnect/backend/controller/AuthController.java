
package com.jobconnect.backend.controller;

import com.jobconnect.backend.dto.RegisterRequest;
import com.jobconnect.backend.dto.LoginRequest;
import com.jobconnect.backend.dto.ChangePasswordRequest;
import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.UserRepository;
import com.jobconnect.backend.security.JwtService;
import com.jobconnect.backend.service.RegistrationVerificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RegistrationVerificationService registrationVerificationService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            RegistrationVerificationService registrationVerificationService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.registrationVerificationService =
                registrationVerificationService;
    }

    // USER REGISTRATION - SEND OTP
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(
            @RequestBody RegisterRequest request) {

        if (request.getFullName() == null ||
                request.getFullName().isBlank() ||
                request.getEmail() == null ||
                request.getEmail().isBlank() ||
                request.getPassword() == null ||
                request.getPassword().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "All required fields must be filled!")
            );
        }

        if (request.getPassword().length() < 8) {
            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Password must contain at least 8 characters!")
            );
        }

        try {
            registrationVerificationService.sendRegistrationOtp(
                    request.getFullName(),
                    request.getEmail(),
                    request.getPassword()
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Verification OTP sent to your email!"
                    )
            );

        } catch (IllegalArgumentException exception) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", exception.getMessage())
            );

        } catch (Exception exception) {
            System.err.println(
                    "Registration OTP email failed: " + exception.getMessage()
            );

            return ResponseEntity.internalServerError().body(
                    Map.of(
                            "message",
                            "Unable to send verification OTP. Please try again."
                    )
            );
        }
    }

    // RESEND REGISTRATION OTP
    @PostMapping("/resend-registration-otp")
    public ResponseEntity<?> resendRegistrationOtp(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email is required!")
            );
        }

        try {
            registrationVerificationService.resendRegistrationOtp(email);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "A new verification OTP has been sent to your email!"
                    )
            );

        } catch (IllegalArgumentException exception) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", exception.getMessage())
            );

        } catch (Exception exception) {
            System.err.println(
                    "Resend registration OTP email failed: " + exception.getMessage()
            );

            return ResponseEntity.internalServerError().body(
                    Map.of(
                            "message",
                            "Unable to resend OTP. Please try again."
                    )
            );
        }
    }

    // VERIFY REGISTRATION OTP AND CREATE ACCOUNT
    @PostMapping("/verify-registration-otp")
    public ResponseEntity<?> verifyRegistrationOtp(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");
        String otp = request.get("otp");

        if (email == null || email.isBlank() ||
                otp == null || otp.isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Email and OTP are required!"
                    )
            );
        }

        try {
            User savedUser =
                    registrationVerificationService.verifyRegistrationOtp(
                            email,
                            otp
                    );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Email verified and registration successful!",
                            "userId",
                            savedUser.getUserId(),
                            "fullName",
                            savedUser.getFullName(),
                            "email",
                            savedUser.getEmail(),
                            "userRole",
                            savedUser.getUserRole()
                    )
            );

        } catch (IllegalArgumentException exception) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", exception.getMessage())
            );
        }
    }

    // USER LOGIN API WITH JWT TOKEN
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(
            @RequestBody LoginRequest request) {

        if (request.getEmail() == null ||
                request.getEmail().isBlank() ||
                request.getPassword() == null ||
                request.getPassword().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Email and password are required!"
                    )
            );
        }

        String email = request.getEmail()
                .trim().toLowerCase();

        var optionalUser = userRepository.findByEmail(email);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(401).body(
                    Map.of(
                            "message",
                            "Invalid email or password!"
                    )
            );
        }

        User user = optionalUser.get();

        boolean passwordMatches =
                passwordEncoder.matches(
                        request.getPassword(),
                        user.getPassword()
                );

        if (!passwordMatches) {
            return ResponseEntity.status(401).body(
                    Map.of(
                            "message",
                            "Invalid email or password!"
                    )
            );
        }

        String token = jwtService.generateToken(
                user.getUserId(),
                user.getEmail(),
                user.getUserRole()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message", "Login successful!",
                        "userId", user.getUserId(),
                        "fullName", user.getFullName(),
                        "email", user.getEmail(),
                        "userRole", user.getUserRole(),
                        "token", token
                )
        );
    }

    // CHANGE PASSWORD API
    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestParam Integer userId,
            @RequestBody ChangePasswordRequest request) {

        if (request.getCurrentPassword() == null ||
                request.getNewPassword() == null ||
                request.getConfirmPassword() == null ||
                request.getCurrentPassword().isBlank() ||
                request.getNewPassword().isBlank() ||
                request.getConfirmPassword().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "All password fields are required!"
                    )
            );
        }

        if (request.getNewPassword().length() < 8) {
            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "New password must contain at least 8 characters!"
                    )
            );
        }

        if (!request.getNewPassword().equals(
                request.getConfirmPassword())) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "New password and confirm password do not match!"
                    )
            );
        }

        var optionalUser = userRepository.findById(userId);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(404).body(
                    Map.of("message", "User not found!")
            );
        }

        User user = optionalUser.get();

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword())) {

            return ResponseEntity.status(401).body(
                    Map.of(
                            "message",
                            "Current password is incorrect!"
                    )
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Password changed successfully!"
                )
        );
    }
}
