
package com.jobconnect.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    // 1. Send application status email
    public void sendApplicationStatusEmail(
            String recipientEmail,
            String jobId,
            String status) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(recipientEmail);
        message.setSubject(
                "JobConnect - Application Status Update"
        );

        message.setText(
                "Hello,\n\n" +
                "Your job application status has been updated.\n\n" +
                "Job ID: " + jobId + "\n" +
                "New Status: " + status + "\n\n" +
                "Thank you for using JobConnect!\n\n" +
                "Regards,\n" +
                "JobConnect Team"
        );

        mailSender.send(message);
    }

    // 2. Send password reset OTP email
    public void sendPasswordResetOtpEmail(
            String recipientEmail,
            String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(recipientEmail);

        message.setSubject(
                "JobConnect - Password Reset OTP"
        );

        message.setText(
                "Hello,\n\n" +
                "We received a request to reset your JobConnect password.\n\n" +
                "Your OTP is: " + otp + "\n\n" +
                "This OTP is valid for 5 minutes.\n\n" +
                "Do not share this OTP with anyone.\n\n" +
                "If you did not request a password reset, " +
                "please ignore this email.\n\n" +
                "Regards,\n" +
                "JobConnect Team"
        );

        mailSender.send(message);
    }

    // 3. Send registration verification OTP email
    public void sendRegistrationOtpEmail(
            String recipientEmail,
            String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(recipientEmail);

        message.setSubject(
                "JobConnect - Email Verification OTP"
        );

        message.setText(
                "Hello,\n\n" +
                "Thank you for registering with JobConnect!\n\n" +
                "Your email verification OTP is: " + otp + "\n\n" +
                "This OTP is valid for 5 minutes.\n\n" +
                "Do not share this OTP with anyone.\n\n" +
                "Enter this OTP on the JobConnect registration page " +
                "to complete your account registration.\n\n" +
                "Regards,\n" +
                "JobConnect Team"
        );

        mailSender.send(message);
    }
}
