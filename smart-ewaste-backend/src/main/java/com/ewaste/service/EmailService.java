package com.ewaste.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Email Service
 * 
 * Handles sending emails for user verification and notifications
 */
@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.url}")
    private String appUrl;

    /**
     * Send verification email with password setup link
     * 
     * @param toEmail User's email address
     * @param userName User's name
     * @param verificationToken Unique verification token
     */
    public void sendVerificationEmail(String toEmail, String userName, String verificationToken) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Smart e-Waste - Email Verification & Password Setup");
            
            String verificationLink = appUrl + "/set-password?token=" + verificationToken;
            
            String emailBody = String.format(
                "Hello %s,\n\n" +
                "Thank you for registering with Smart e-Waste Collection & Management System!\n\n" +
                "To complete your registration, please verify your email address and set your password by clicking the link below:\n\n" +
                "%s\n\n" +
                "This link will expire in 24 hours.\n\n" +
                "If you did not create this account, please ignore this email.\n\n" +
                "Best regards,\n" +
                "Smart e-Waste Team",
                userName,
                verificationLink
            );
            
            message.setText(emailBody);
            
            mailSender.send(message);
            
            System.out.println("Verification email sent successfully to: " + toEmail);
            
        } catch (Exception e) {
            System.err.println("Failed to send verification email: " + e.getMessage());
            throw new RuntimeException("Failed to send verification email. Please try again later.");
        }
    }

    /**
     * Send password reset successful notification
     * 
     * @param toEmail User's email address
     * @param userName User's name
     */
    public void sendPasswordSetSuccessEmail(String toEmail, String userName) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Smart e-Waste - Account Activated");
            
            String emailBody = String.format(
                "Hello %s,\n\n" +
                "Your email has been verified and your password has been set successfully!\n\n" +
                "Your account is now active. You can login to the Smart e-Waste system using your email and password.\n\n" +
                "Login here: %s/login\n\n" +
                "Best regards,\n" +
                "Smart e-Waste Team",
                userName,
                appUrl
            );
            
            message.setText(emailBody);
            
            mailSender.send(message);
            
            System.out.println("Account activation email sent successfully to: " + toEmail);
            
        } catch (Exception e) {
            System.err.println("Failed to send activation email: " + e.getMessage());
            // Don't throw exception here - user can still login even if email fails
        }
    }

    /**
     * Send pickup request approval email
     * 
     * @param toEmail User's email address
     * @param userName User's name
     * @param requestId Pickup request ID
     * @param deviceType Device type
     */
    public void sendPickupApprovalEmail(String toEmail, String userName, String requestId, String deviceType) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Smart e-Waste - Pickup Request Approved");
            
            String emailBody = String.format(
                "Hello %s,\n\n" +
                "Great news! Your e-waste pickup request has been approved.\n\n" +
                "Request Details:\n" +
                "- Request ID: %s\n" +
                "- Device Type: %s\n" +
                "- Status: NEW\n\n" +
                "Our team will process your request and contact you soon for pickup scheduling.\n\n" +
                "You can track your request status by logging into your dashboard: %s/dashboard\n\n" +
                "Thank you for contributing to a cleaner environment!\n\n" +
                "Best regards,\n" +
                "Smart e-Waste Team",
                userName,
                requestId,
                deviceType,
                appUrl
            );
            
            message.setText(emailBody);
            mailSender.send(message);
            
            System.out.println("Pickup approval email sent successfully to: " + toEmail);
            
        } catch (Exception e) {
            System.err.println("Failed to send pickup approval email: " + e.getMessage());
        }
    }

    /**
     * Send pickup request rejection email
     * 
     * @param toEmail User's email address
     * @param userName User's name
     * @param deviceType Device type
     * @param reason Rejection reason
     */
    public void sendPickupRejectionEmail(String toEmail, String userName, String deviceType, String reason) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Smart e-Waste - Pickup Request Update");
            
            String emailBody = String.format(
                "Hello %s,\n\n" +
                "We regret to inform you that your e-waste pickup request for %s could not be approved at this time.\n\n" +
                "Reason: %s\n\n" +
                "You can submit a new request or contact our support team for more information.\n\n" +
                "Login to your dashboard: %s/dashboard\n\n" +
                "Best regards,\n" +
                "Smart e-Waste Team",
                userName,
                deviceType,
                reason,
                appUrl
            );
            
            message.setText(emailBody);
            mailSender.send(message);
            
            System.out.println("Pickup rejection email sent successfully to: " + toEmail);
            
        } catch (Exception e) {
            System.err.println("Failed to send pickup rejection email: " + e.getMessage());
        }
    }

    /**
     * Send pickup request status update email
     * 
     * @param toEmail User's email address
     * @param userName User's name
     * @param requestId Pickup request ID
     * @param deviceType Device type
     * @param status New status
     */
    public void sendPickupStatusUpdateEmail(String toEmail, String userName, String requestId, String deviceType, String status) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Smart e-Waste - Pickup Request Status Update");
            
            String statusMessage;
            if (status.equals("IN_PROGRESS")) {
                statusMessage = "Your pickup request is now in progress. Our team is working on scheduling your pickup.";
            } else if (status.equals("RESOLVED")) {
                statusMessage = "Your pickup request has been completed successfully. Thank you for your contribution!";
            } else {
                statusMessage = "Your pickup request status has been updated to: " + status;
            }
            
            String emailBody = String.format(
                "Hello %s,\n\n" +
                "%s\n\n" +
                "Request Details:\n" +
                "- Request ID: %s\n" +
                "- Device Type: %s\n" +
                "- Status: %s\n\n" +
                "You can view more details by logging into your dashboard: %s/dashboard\n\n" +
                "Best regards,\n" +
                "Smart e-Waste Team",
                userName,
                statusMessage,
                requestId,
                deviceType,
                status,
                appUrl
            );
            
            message.setText(emailBody);
            mailSender.send(message);
            
            System.out.println("Pickup status update email sent successfully to: " + toEmail);
            
        } catch (Exception e) {
            System.err.println("Failed to send pickup status update email: " + e.getMessage());
        }
    }

    /**
     * Send email notification when admin changes pickup date
     * 
     * @param toEmail User's email
     * @param userName User's name
     * @param requestId Request ID
     * @param deviceType Device type
     * @param oldDate Original pickup date
     * @param newDate New pickup date
     * @param reason Reason for date change
     */
    public void sendPickupDateChangeEmail(String toEmail, String userName, String requestId, 
                                          String deviceType, java.time.LocalDateTime oldDate, 
                                          java.time.LocalDateTime newDate, String reason) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            
            // Determine if date was postponed or preponed
            String changeType = newDate.isAfter(oldDate) ? "Postponed" : "Preponed";
            message.setSubject("Smart e-Waste - Pickup Date " + changeType);
            
            // Format dates
            String oldDateFormatted = oldDate != null ? 
                oldDate.toLocalDate().toString() + " at " + 
                oldDate.toLocalTime().toString().substring(0, 5) : "Not set";
            String newDateFormatted = newDate.toLocalDate().toString() + " at " + 
                newDate.toLocalTime().toString().substring(0, 5);
            
            String emailBody = String.format(
                "╔════════════════════════════════════════════════════════════════╗\n" +
                "║        SMART E-WASTE COLLECTION & MANAGEMENT SYSTEM          ║\n" +
                "║                  PICKUP DATE UPDATED                         ║\n" +
                "╚════════════════════════════════════════════════════════════════╝\n\n" +
                "Dear %s,\n\n" +
                "Your e-waste pickup schedule has been updated by our admin team.\n\n" +
                "┌─────────────────────────────────────────────────────────────┐\n" +
                "│ REQUEST DETAILS                                             │\n" +
                "├─────────────────────────────────────────────────────────────┤\n" +
                "│ Request ID    : %-45s │\n" +
                "│ Device Type   : %-45s │\n" +
                "│ Change Type   : %-45s │\n" +
                "└─────────────────────────────────────────────────────────────┘\n\n" +
                "┌─────────────────────────────────────────────────────────────┐\n" +
                "│ SCHEDULE CHANGES                                            │\n" +
                "├─────────────────────────────────────────────────────────────┤\n" +
                "│ Original Date : %-45s │\n" +
                "│ New Date      : %-45s │\n" +
                "└─────────────────────────────────────────────────────────────┘\n\n" +
                "┌─────────────────────────────────────────────────────────────┐\n" +
                "│ REASON FOR CHANGE                                           │\n" +
                "├─────────────────────────────────────────────────────────────┤\n" +
                "│ %s\n" +
                "└─────────────────────────────────────────────────────────────┘\n\n" +
                "WHAT'S NEXT?\n" +
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                "✓ Please be available at the pickup address on the new date\n" +
                "✓ Keep your e-waste items ready for collection\n" +
                "✓ Track your request status on your dashboard\n" +
                "✓ Contact us if you have any concerns\n\n" +
                "View Request Details: %s/dashboard\n\n" +
                "If you have any questions or concerns about this change, please\n" +
                "contact our support team or reply to this email.\n\n" +
                "Thank you for your cooperation!\n\n" +
                "═══════════════════════════════════════════════════════════════\n" +
                "Best Regards,\n" +
                "Smart e-Waste Collection Team\n" +
                "Making the world greener, one device at a time! 🌱\n" +
                "═══════════════════════════════════════════════════════════════\n\n" +
                "This is an automated message. Please do not reply directly to\n" +
                "this email. For support, visit our website or contact us through\n" +
                "your dashboard.\n",
                userName,
                requestId,
                deviceType,
                changeType,
                oldDateFormatted,
                newDateFormatted,
                reason != null && !reason.isEmpty() ? reason : "Administrative scheduling adjustment",
                appUrl
            );
            
            message.setText(emailBody);
            mailSender.send(message);
            
            System.out.println("Pickup date change email sent successfully to: " + toEmail);
            
        } catch (Exception e) {
            System.err.println("Failed to send pickup date change email: " + e.getMessage());
        }
    }
}
