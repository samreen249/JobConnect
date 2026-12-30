
package com.jobconnect.backend.controller;

import com.jobconnect.backend.service.PasswordResetService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth/password")
@CrossOrigin(origins = "http://localhost:5173")
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    public PasswordResetController(
            PasswordResetService passwordResetService) {

        this.passwordResetService = passwordResetService;
    }

    // 1. Request password reset OTP
    @PostMapping("/forgot")
    public ResponseEntity<?> forgotPassword(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email is required!")
            );
        }

        passwordResetService.sendOtp(email);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "If the email is registered, an OTP has been sent."
                )
        );
    }

    // 2. Verify OTP
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");
        String otp = request.get("otp");

        if (email == null || email.isBlank()
                || otp == null || otp.isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Email and OTP are required!"
                    )
            );
        }

        boolean valid =
                passwordResetService.verifyOtp(email, otp);

        if (!valid) {
            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Invalid or expired OTP!"
                    )
            );
        }

        return ResponseEntity.ok(
                Map.of("message", "OTP verified successfully!")
        );
    }

    // 3. Reset password
    @PostMapping("/reset")
    public ResponseEntity<?> resetPassword(
            @RequestBody Map<String, String> request) {

        try {
            String email = request.get("email");
            String otp = request.get("otp");
            String newPassword = request.get("newPassword");
            String confirmPassword = request.get("confirmPassword");

            if (email == null || email.isBlank()
                    || otp == null || otp.isBlank()) {

                return ResponseEntity.badRequest().body(
                        Map.of(
                                "message",
                                "Email and OTP are required!"
                        )
                );
            }

            passwordResetService.resetPassword(
                    email,
                    otp,
                    newPassword,
                    confirmPassword
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Password reset successfully!"
                    )
            );

        } catch (IllegalArgumentException exception) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            exception.getMessage()
                    )
            );
        }
    }
}
