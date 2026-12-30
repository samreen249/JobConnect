
package com.jobconnect.backend.service;

import com.jobconnect.backend.model.RegistrationOtp;
import com.jobconnect.backend.model.User;
import com.jobconnect.backend.repository.RegistrationOtpRepository;
import com.jobconnect.backend.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class RegistrationVerificationService {

    private final RegistrationOtpRepository registrationOtpRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    public RegistrationVerificationService(
            RegistrationOtpRepository registrationOtpRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.registrationOtpRepository = registrationOtpRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    // 1. Send registration OTP
    @Transactional
    public void sendRegistrationOtp(
            String fullName,
            String email,
            String password) {

        String normalizedEmail = email.trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "Email is already registered!"
            );
        }

        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        RegistrationOtp registrationOtp = new RegistrationOtp();

        registrationOtp.setEmail(normalizedEmail);
        registrationOtp.setFullName(fullName.trim());

        registrationOtp.setPasswordHash(
                passwordEncoder.encode(password)
        );

        registrationOtp.setOtpHash(
                passwordEncoder.encode(otp)
        );

        registrationOtp.setExpiresAt(
                LocalDateTime.now().plusMinutes(5)
        );

        registrationOtp.setVerified(false);

        registrationOtpRepository.deleteByEmail(normalizedEmail);

        registrationOtpRepository.save(registrationOtp);

        emailService.sendRegistrationOtpEmail(
                normalizedEmail,
                otp
        );
    }

    // 2. Resend registration OTP
    @Transactional
    public void resendRegistrationOtp(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "Email is required!"
            );
        }

        String normalizedEmail = email.trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "Email is already registered!"
            );
        }

        Optional<RegistrationOtp> optionalOtp =
                registrationOtpRepository
                        .findTopByEmailOrderByCreatedAtDesc(
                                normalizedEmail
                        );

        if (optionalOtp.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please register again!"
            );
        }

        RegistrationOtp registrationOtp = optionalOtp.get();

        if (registrationOtp.isVerified()) {
            throw new IllegalArgumentException(
                    "This registration is already verified!"
            );
        }

        String newOtp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        registrationOtp.setOtpHash(
                passwordEncoder.encode(newOtp)
        );

        registrationOtp.setExpiresAt(
                LocalDateTime.now().plusMinutes(5)
        );

        registrationOtpRepository.save(registrationOtp);

        emailService.sendRegistrationOtpEmail(
                normalizedEmail,
                newOtp
        );
    }

    // 3. Verify registration OTP and create account
    @Transactional
    public User verifyRegistrationOtp(
            String email,
            String otp) {

        if (email == null || email.isBlank() ||
                otp == null || !otp.matches("\\d{6}")) {

            throw new IllegalArgumentException(
                    "Please enter a valid 6-digit OTP!"
            );
        }

        String normalizedEmail = email.trim().toLowerCase();

        Optional<RegistrationOtp> optionalOtp =
                registrationOtpRepository
                        .findTopByEmailOrderByCreatedAtDesc(
                                normalizedEmail
                        );

        if (optionalOtp.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please request a new OTP!"
            );
        }

        RegistrationOtp registrationOtp = optionalOtp.get();

        if (registrationOtp.isVerified()) {
            throw new IllegalArgumentException(
                    "This OTP has already been used!"
            );
        }

        if (!registrationOtp.getExpiresAt().isAfter(
                LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "OTP has expired. Please request a new OTP!"
            );
        }

        if (!passwordEncoder.matches(
                otp,
                registrationOtp.getOtpHash())) {

            throw new IllegalArgumentException(
                    "Invalid OTP!"
            );
        }

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "Email is already registered!"
            );
        }

        User user = new User();

        user.setFullName(registrationOtp.getFullName());
        user.setEmail(normalizedEmail);
        user.setPassword(registrationOtp.getPasswordHash());
        user.setUserRole("JOB_SEEKER");

        User savedUser = userRepository.save(user);

        registrationOtp.setVerified(true);

        registrationOtpRepository.save(registrationOtp);

        return savedUser;
    }
}
