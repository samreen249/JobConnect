
package com.jobconnect.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;
import java.util.List;

@Service
public class EmailService {

    @Value("${resend.api.key}")
    private String resendApiKey;

    private final RestClient restClient = RestClient.builder()
            .baseUrl("https://api.resend.com")
            .build();

    private void sendEmail(
            String recipientEmail,
            String subject,
            String body) {

        Map<String, Object> request = Map.of(
                "from", "JobConnect <onboarding@resend.dev>",
                "to", List.of(recipientEmail),
                "subject", subject,
                "text", body
        );

        restClient.post()
                .uri("/emails")
                .header(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + resendApiKey
                )
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }

    // 1. Application status email
    public void sendApplicationStatusEmail(
            String recipientEmail,
            String jobId,
            String status) {

        String body =
                "Hello,\n\n" +
                "Your job application status has been updated.\n\n" +
                "Job ID: " + jobId + "\n" +
                "New Status: " + status + "\n\n" +
                "Thank you for using JobConnect!\n\n" +
                "Regards,\nJobConnect Team";

        sendEmail(
                recipientEmail,
                "JobConnect - Application Status Update",
                body
        );
    }

    // 2. Password reset OTP email
    public void sendPasswordResetOtpEmail(
            String recipientEmail,
            String otp) {

        String body =
                "Hello,\n\n" +
                "We received a request to reset your JobConnect password.\n\n" +
                "Your OTP is: " + otp + "\n\n" +
                "This OTP is valid for 5 minutes.\n\n" +
                "Do not share this OTP with anyone.\n\n" +
                "Regards,\nJobConnect Team";

        sendEmail(
                recipientEmail,
                "JobConnect - Password Reset OTP",
                body
        );
    }

    // 3. Registration verification OTP email
    public void sendRegistrationOtpEmail(
            String recipientEmail,
            String otp) {

        String body =
                "Hello,\n\n" +
                "Thank you for registering with JobConnect!\n\n" +
                "Your email verification OTP is: " + otp + "\n\n" +
                "This OTP is valid for 5 minutes.\n\n" +
                "Do not share this OTP with anyone.\n\n" +
                "Enter this OTP on the JobConnect registration page " +
                "to complete your account registration.\n\n" +
                "Regards,\nJobConnect Team";

        sendEmail(
                recipientEmail,
                "JobConnect - Email Verification OTP",
                body
        );
    }
}
