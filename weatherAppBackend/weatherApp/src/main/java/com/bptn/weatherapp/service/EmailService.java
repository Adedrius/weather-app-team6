package com.bptn.weatherapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.provider.ResourceProvider;
import com.bptn.weatherapp.security.JwtService;

import jakarta.mail.internet.MimeMessage;

/** Sends account-related email using Thymeleaf templates. */
@Service
public class EmailService {

    final Logger logger = LoggerFactory.getLogger(this.getClass());

    @Value("${spring.mail.username}")
    private String emailFrom;

    @Autowired
    JwtService jwtService;

    @Autowired
    ResourceProvider provider;

    @Autowired
    TemplateEngine templateEngine;

    @Autowired
    JavaMailSender javaMailSender;

    /** Sends an account verification email without blocking the signup request. */
    @Async
    public void sendVerificationEmail(User user) {
        this.sendEmail(
                user,
                this.provider.getClientVerifyParam(),
                "verify_email",
                String.format("Welcome %s %s", user.getFirstName(), user.getLastName()),
                this.provider.getClientVerifyExpiration()
        );
    }

    /** Sends an asynchronous password-reset email with a time-limited link. */
    @Async
    public void sendResetPasswordEmail(User user) {
        this.sendEmail(
                user,
                this.provider.getClientResetParam(),
                "reset_password",
                "Reset your password",
                this.provider.getClientResetExpiration()
        );
    }

    /** Renders and sends an email with a user-specific, expiring token. */
    private void sendEmail(User user, String clientParam, String templateName, String emailSubject, long expiration) {
        try {
            Context context = new Context();
            context.setVariable("user", user);
            context.setVariable("client", this.provider.getClientUrl());
            context.setVariable("param", clientParam);
            context.setVariable("token", this.jwtService.generateJwtToken(user.getUsername(), expiration));

            // Render the configured template before composing the message.
            String process = this.templateEngine.process(templateName, context);

            MimeMessage mimeMessage = this.javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage);

            helper.setFrom(this.emailFrom, "WeatherApp - Obsidi Academy");
            helper.setSubject(emailSubject);
            helper.setText(process, true);
            helper.setTo(user.getEmailId());

            this.javaMailSender.send(mimeMessage);

            this.logger.debug("Email sent to {}", user.getEmailId());
        } catch (Exception ex) {
            this.logger.error("Error while sending email for user {}", user.getUsername(), ex);
        }
    }
}
