package com.bptn.weatherapp.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bptn.weatherapp.domain.FavouriteCityResponse;
import com.bptn.weatherapp.service.FavouriteCityService;

@CrossOrigin
@RestController
@RequestMapping("/favourites")
public class FavouriteCityController {

    @Autowired
    private FavouriteCityService favouriteCityService;

    // Add a favourite city
    @PostMapping("/{cityId}")
    public void createFavouriteCity(
            @PathVariable("cityId") Integer cityId) {
        favouriteCityService.createFavouriteCity(cityId);
    }

    // Retrieve the user's favourite cities
    @GetMapping
    public FavouriteCityResponse getFavouriteCities() {
        return favouriteCityService.getFavouriteCities();
    }

    // Delete a favourite city
    @DeleteMapping("/{favouriteCityId}")
    public void deleteFavouriteCity(
            @PathVariable("favouriteCityId") Integer favouriteCityId) {

        favouriteCityService.deleteFavouriteCity(favouriteCityId);
    }
}