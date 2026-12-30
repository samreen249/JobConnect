
package com.jobconnect.backend.service;

import com.jobconnect.backend.model.PasswordResetOtp;
import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.PasswordResetOtpRepository;
import com.jobconnect.backend.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class PasswordResetService {

    private final PasswordResetOtpRepository otpRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(
            PasswordResetOtpRepository otpRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.otpRepository = otpRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    // 1. Generate and send OTP
    @Transactional
    public void sendOtp(String email) {

        String normalizedEmail = email.trim().toLowerCase();

        Optional<User> userOptional =
                userRepository.findByEmail(normalizedEmail);

        // Do not reveal whether an account exists.
        if (userOptional.isEmpty()) {
            return;
        }

        // Generate a random 6-digit OTP.
        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        PasswordResetOtp resetOtp = new PasswordResetOtp();

        resetOtp.setEmail(normalizedEmail);

        // Store only the encrypted OTP.
        resetOtp.setOtpHash(passwordEncoder.encode(otp));

        // OTP expires after 5 minutes.
        resetOtp.setExpiresAt(
                LocalDateTime.now().plusMinutes(5)
        );

        resetOtp.setUsed(false);

        otpRepository.save(resetOtp);

        // Send OTP to registered email.
        emailService.sendPasswordResetOtpEmail(
                normalizedEmail,
                otp
        );
    }

    // 2. Verify OTP
    public boolean verifyOtp(String email, String otp) {

        PasswordResetOtp resetOtp =
                getValidOtp(email, otp);

        return resetOtp != null;
    }

    // 3. Reset password
    @Transactional
    public void resetPassword(
            String email,
            String otp,
            String newPassword,
            String confirmPassword) {

        if (newPassword == null ||
                confirmPassword == null ||
                newPassword.isBlank() ||
                confirmPassword.isBlank()) {

            throw new IllegalArgumentException(
                    "Password fields are required!"
            );
        }

        if (newPassword.length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters!"
            );
        }

        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException(
                    "Passwords do not match!"
            );
        }

        PasswordResetOtp resetOtp =
                getValidOtp(email, otp);

        if (resetOtp == null) {
            throw new IllegalArgumentException(
                    "Invalid or expired OTP!"
            );
        }

        String normalizedEmail = email.trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid or expired OTP!"
                        )
                );

        // Encrypt and update the new password.
        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        userRepository.save(user);

        // OTP can no longer be used.
        resetOtp.setUsed(true);

        otpRepository.save(resetOtp);
    }

    // 4. Find and validate OTP
    private PasswordResetOtp getValidOtp(
            String email,
            String otp) {

        if (email == null || email.isBlank() ||
                otp == null || !otp.matches("\\d{6}")) {

            return null;
        }

        String normalizedEmail = email.trim().toLowerCase();

        Optional<PasswordResetOtp> optionalOtp =
                otpRepository
                        .findTopByEmailAndUsedFalseOrderByCreatedAtDesc(
                                normalizedEmail
                        );

        if (optionalOtp.isEmpty()) {
            return null;
        }

        PasswordResetOtp resetOtp = optionalOtp.get();

        // Check expiration.
        if (!resetOtp.getExpiresAt().isAfter(
                LocalDateTime.now())) {
            return null;
        }

        // Compare entered OTP with encrypted OTP.
        if (!passwordEncoder.matches(
                otp,
                resetOtp.getOtpHash())) {
            return null;
        }

        return resetOtp;
    }
}
