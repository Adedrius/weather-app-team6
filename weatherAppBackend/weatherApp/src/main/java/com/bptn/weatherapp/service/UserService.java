package com.bptn.weatherapp.service;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.exception.domain.EmailExistException;
import com.bptn.weatherapp.exception.domain.EmailNotVerifiedException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.exception.domain.UsernameExistException;
import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.provider.ResourceProvider;
import com.bptn.weatherapp.repository.UserRepository;
import com.bptn.weatherapp.security.JwtService;

/** Handles user registration, email verification, and authentication. */
@Service
public class UserService {

    final Logger logger = LoggerFactory.getLogger(this.getClass());

    @Autowired
    EmailService emailService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    JwtService jwtService;

    @Autowired
    ResourceProvider provider;

    /** Rejects a username or email address that is already registered. */
    public void validateUsernameAndEmail(String username, String emailId) {
        Optional<User> userByUsername = this.userRepository.findByUsername(username);
        if (userByUsername.isPresent()) {
            throw new UsernameExistException("Username already exists in the system: " + username);
        }

        Optional<User> userByEmail = this.userRepository.findByEmailId(emailId);
        if (userByEmail.isPresent()) {
            throw new EmailExistException("Email already exists in the system: " + emailId);
        }
    }

    /** Normalizes and persists a new user, then starts email verification. */
    public User signup(User user) {
        // Normalize identifiers so lookups are case-insensitive.
        user.setUsername(user.getUsername().toLowerCase(Locale.ROOT));
        user.setEmailId(user.getEmailId().toLowerCase(Locale.ROOT));

        this.validateUsernameAndEmail(user.getUsername(), user.getEmailId());

        user.setEmailVerified(false);
        user.setPassword(this.passwordEncoder.encode(user.getPassword()));
        user.setCreatedOn(Timestamp.from(Instant.now()));

        // Send the verification email using the persisted user record.
        User savedUser = this.userRepository.save(user);
        this.emailService.sendVerificationEmail(savedUser);
        this.logger.debug("User signup complete: {}", savedUser.getUsername());

        return savedUser;
    }

    /** Marks the authenticated user's email address as verified. */
    public void verifyEmail() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + username));

        user.setEmailVerified(true);
        this.userRepository.save(user);
    }

    /** Returns the user only when their email address has been verified. */
    private static User isEmailVerified(User user) {
        if (Boolean.FALSE.equals(user.getEmailVerified())) {
            throw new EmailNotVerifiedException("Email requires verification: " + user.getEmailId());
        }

        return user;
    }

    /** Delegates credential validation to Spring Security. */
    private Authentication authenticate(String username, String password) {
        UsernamePasswordAuthenticationToken authenticationToken =
                new UsernamePasswordAuthenticationToken(username, password);
        return this.authenticationManager.authenticate(authenticationToken);
    }

    /** Authenticates credentials and returns the verified account. */
    public User authenticate(User user) {
        this.authenticate(user.getUsername(), user.getPassword());
        User authenticatedUser = this.userRepository.findByUsername(user.getUsername())
                .orElseThrow(() -> new UserNotFoundException("User not found: " + user.getUsername()));
        return isEmailVerified(authenticatedUser);
    }

    /** Creates an Authorization header containing a signed JWT. */
    public HttpHeaders generateJwtHeader(String username) {
        HttpHeaders headers = new HttpHeaders();
        headers.add(
                HttpHeaders.AUTHORIZATION,
                this.provider.getJwtPrefix()
                        + this.jwtService.generateJwtToken(username, this.provider.getJwtExpiration())
        );
        return headers;
    }

    /** Sends a password-reset email when the supplied email belongs to a user. */
    public void sendResetPasswordEmail(String emailId) {
        Optional<User> user = this.userRepository.findByEmailId(emailId);
        if (user.isPresent()) {
            this.emailService.sendResetPasswordEmail(user.get());
        } else {
            // Avoid exposing account existence beyond the application's debug logs.
            this.logger.debug("No user found for password reset email: {}", emailId);
        }
    }

    /** Replaces the authenticated user's password with its encoded form. */
    public void resetPassword(String password) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + username));

        // Encode the new credential before persisting it.
        user.setPassword(this.passwordEncoder.encode(password));
        this.userRepository.save(user);
    }
}
