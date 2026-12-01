package com.bptn.weatherapp.service;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.exception.domain.EmailExistException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.exception.domain.UsernameExistException;
import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.repository.UserRepository;

@Service
public class UserService {

    final Logger logger = LoggerFactory.getLogger(this.getClass());

    @Autowired
    EmailService emailService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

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

    public User signup(User user) {
        user.setUsername(user.getUsername().toLowerCase(Locale.ROOT));
        user.setEmailId(user.getEmailId().toLowerCase(Locale.ROOT));

        this.validateUsernameAndEmail(user.getUsername(), user.getEmailId());

        user.setEmailVerified(false);
        user.setPassword(this.passwordEncoder.encode(user.getPassword()));
        user.setCreatedOn(Timestamp.from(Instant.now()));

        User savedUser = this.userRepository.save(user);
        this.emailService.sendVerificationEmail(savedUser);
        this.logger.debug("User signup complete: {}", savedUser.getUsername());

        return savedUser;
    }

    public void verifyEmail() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + username));

        user.setEmailVerified(true);
        this.userRepository.save(user);
    }
}
