package com.bptn.weatherapp.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bptn.weatherapp.jpa.User;

/** Provides persistence and lookup operations for user entities. */
public interface UserRepository extends JpaRepository<User, Integer> {

    /** Finds a user by their username. */
    Optional<User> findByUsername(String username);

    /** Finds a user by their email address. */
    Optional<User> findByEmailId(String email);
}
