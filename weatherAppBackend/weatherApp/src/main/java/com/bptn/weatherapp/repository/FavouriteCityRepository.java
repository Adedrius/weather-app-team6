package com.bptn.weatherapp.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bptn.weatherapp.jpa.City;
import com.bptn.weatherapp.jpa.FavouriteCity;
import com.bptn.weatherapp.jpa.User;

public interface FavouriteCityRepository 
        extends JpaRepository<FavouriteCity, Integer> {

    // Retrieve all favourite cities belonging to a user
    List<FavouriteCity> findByUser(User user);

    // Retrieve a favourite city by user and city
    Optional<FavouriteCity> findByUserAndCity(User user, City city);

    // Count the number of favourite cities belonging to a user
    long countByUser(User user);
}