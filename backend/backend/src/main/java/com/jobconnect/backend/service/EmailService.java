package com.jobconnect.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

@Service
public class EmailService {

    private static final String BREVO_EMAIL_URL = "https://api.brevo.com/v3/smtp/email";

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${app.mail.brevo.api-key:}")
    private String brevoApiKey;

    @Value("${app.mail.sender-email:}")
    private String senderEmail;

    @Value("${app.mail.sender-name:JobConnect}")
    private String senderName;

    private void sendEmail(
            String recipientEmail,
            String subject,
            String body) {

        if (brevoApiKey != null && !brevoApiKey.isBlank()) {
            sendViaBrevo(recipientEmail, subject, body);
            return;
        }

        if (mailSender == null) {
            throw new IllegalStateException(
                    "No email transport configured. Set BREVO_API_KEY or SMTP settings."
            );
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(recipientEmail);
        message.setSubject(subject);
        message.setText(body);

        mailSender.send(message);
    }

    private void sendViaBrevo(
            String recipientEmail,
            String subject,
            String body) {

        if (senderEmail == null || senderEmail.isBlank()) {
            throw new IllegalStateException(
                    "MAIL_SENDER_EMAIL (or MAIL_USERNAME) must be set when using BREVO_API_KEY."
            );
        }

        String payload = "{"
                + "\"sender\":{\"name\":\"" + escapeJson(senderName) + "\","
                + "\"email\":\"" + escapeJson(senderEmail.trim()) + "\"},"
                + "\"to\":[{\"email\":\"" + escapeJson(recipientEmail.trim()) + "\"}],"
                + "\"subject\":\"" + escapeJson(subject) + "\","
                + "\"textContent\":\"" + escapeJson(body) + "\""
                + "}";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BREVO_EMAIL_URL))
                .timeout(Duration.ofSeconds(10))
                .header("accept", "application/json")
                .header("content-type", "application/json")
                .header("api-key", brevoApiKey.trim())
                .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
            );

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new RuntimeException(
                        "Brevo API returned HTTP " + response.statusCode()
                        + ": " + response.body()
                );
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Email request interrupted.", e);
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Failed to send email via Brevo API.", e);
        }
    }

    private String escapeJson(String value) {
        if (value == null) {
            return "";
        }

        StringBuilder sb = new StringBuilder(value.length() + 16);
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (c < 0x20) {
                        sb.append(String.format("\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
                }
            }
        }
        return sb.toString();
    }

    // 1. Send application status email
    public void sendApplicationStatusEmail(
            String recipientEmail,
            String jobId,
            String status) {

        sendEmail(
                recipientEmail,
                "JobConnect - Application Status Update",
                "Hello,\n\n"
                + "Your job application status has been updated.\n\n"
                + "Job ID: " + jobId + "\n"
                + "New Status: " + status + "\n\n"
                + "Thank you for using JobConnect!\n\n"
                + "Regards,\n"
                + "JobConnect Team"
        );
    }

    // 2. Send password reset OTP email
    public void sendPasswordResetOtpEmail(
            String recipientEmail,
            String otp) {

        sendEmail(
                recipientEmail,
                "JobConnect - Password Reset OTP",
                "Hello,\n\n"
                + "We received a request to reset your JobConnect password.\n\n"
                + "Your OTP is: " + otp + "\n\n"
                + "This OTP is valid for 5 minutes.\n\n"
                + "Do not share this OTP with anyone.\n\n"
                + "If you did not request a password reset, "
                + "please ignore this email.\n\n"
                + "Regards,\n"
                + "JobConnect Team"
        );
    }

    // 3. Send registration verification OTP email
    public void sendRegistrationOtpEmail(
            String recipientEmail,
            String otp) {

        sendEmail(
                recipientEmail,
                "JobConnect - Email Verification OTP",
                "Hello,\n\n"
                + "Thank you for registering with JobConnect!\n\n"
                + "Your email verification OTP is: " + otp + "\n\n"
                + "This OTP is valid for 5 minutes.\n\n"
                + "Do not share this OTP with anyone.\n\n"
                + "Enter this OTP on the JobConnect registration page "
                + "to complete your account registration.\n\n"
                + "Regards,\n"
                + "JobConnect Team"
        );
    }
}
