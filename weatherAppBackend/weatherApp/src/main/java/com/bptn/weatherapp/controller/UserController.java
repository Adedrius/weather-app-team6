package com.bptn.weatherapp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.service.UserService;

/** Exposes user signup, email verification, and login endpoints. */
@CrossOrigin(exposedHeaders = "Authorization")
@RestController
@RequestMapping("/user")
public class UserController {

    final Logger logger = LoggerFactory.getLogger(this.getClass());

    @Autowired
    UserService userService;

    /** Registers the user described in the request body. */
    @PostMapping("/signup")
    public User signup(@RequestBody User user) {
        this.logger.debug("Signing up user: {}", user.getUsername());
        return this.userService.signup(user);
    }

    /** Verifies the email address belonging to the authenticated user. */
    @GetMapping("/verify/email")
    public void verifyEmail() {
        this.logger.debug("Verifying user email");
        this.userService.verifyEmail();
    }

    /** Authenticates a user and returns their JWT in the response headers. */
    @PostMapping("/login")
    public ResponseEntity<User> login(@RequestBody User user) {
        this.logger.debug("Authenticating user: {}", user.getUsername());
        User authenticatedUser = this.userService.authenticate(user);
        HttpHeaders jwtHeader = this.userService.generateJwtHeader(authenticatedUser.getUsername());
        this.logger.debug("Authentication successful for user: {}", authenticatedUser.getUsername());
        return new ResponseEntity<>(authenticatedUser, jwtHeader, HttpStatus.OK);
    }

    /** Requests a password-reset email for the supplied address. */
    @GetMapping("/reset/{emailId}")
    public void sendResetPasswordEmail(@PathVariable String emailId) {
        // The service intentionally handles unknown addresses without exposing account existence.
        this.logger.debug("Sending password reset email to {}", emailId);
        this.userService.sendResetPasswordEmail(emailId);
    }

    /** Resets the authenticated user's password using the supplied request parameter. */
    @PostMapping("/reset")
    public void passwordReset(@RequestParam String password) {
        // Do not log the password; it is sensitive credential data.
        this.logger.debug("Resetting password for the authenticated user");
        this.userService.resetPassword(password);
    }
}
