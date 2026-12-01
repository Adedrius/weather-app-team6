package com.bptn.weatherapp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.service.UserService;

@CrossOrigin(exposedHeaders = "Authorization")
@RestController
@RequestMapping("/user")
public class UserController {

    final Logger logger = LoggerFactory.getLogger(this.getClass());

    @Autowired
    UserService userService;

    @PostMapping("/signup")
    public User signup(@RequestBody User user) {
        this.logger.debug("Signing up user: {}", user.getUsername());
        return this.userService.signup(user);
    }

    @GetMapping("/verify/email")
    public void verifyEmail() {
        this.logger.debug("Verifying user email");
        this.userService.verifyEmail();
    }

    @PostMapping("/login")
    public ResponseEntity<User> login(@RequestBody User user) {
        this.logger.debug("Authenticating user: {}", user.getUsername());
        User authenticatedUser = this.userService.authenticate(user);
        HttpHeaders jwtHeader = this.userService.generateJwtHeader(authenticatedUser.getUsername());
        this.logger.debug("Authentication successful for user: {}", authenticatedUser.getUsername());
        return new ResponseEntity<>(authenticatedUser, jwtHeader, HttpStatus.OK);
    }
}
