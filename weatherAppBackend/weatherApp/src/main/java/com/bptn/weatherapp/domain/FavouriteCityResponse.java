package com.bptn.weatherapp.domain;

import java.util.List;

import com.bptn.weatherapp.jpa.FavouriteCity;

public class FavouriteCityResponse {

    // List of the user's favourite cities
    private List<FavouriteCity> favouriteCities;

    // Maximum number of favourite cities allowed
    private int maxFavouriteCities;

    // Parameterized constructor
    public FavouriteCityResponse(
            List<FavouriteCity> favouriteCities,
            int maxFavouriteCities) {

        this.favouriteCities = favouriteCities;
        this.maxFavouriteCities = maxFavouriteCities;
    }

    public List<FavouriteCity> getFavouriteCities() {
        return favouriteCities;
    }

    public int getMaxFavouriteCities() {
        return maxFavouriteCities;
    }
}