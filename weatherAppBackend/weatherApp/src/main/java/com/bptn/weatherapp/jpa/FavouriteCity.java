package com.bptn.weatherapp.jpa;

import java.io.Serializable;
import java.sql.Timestamp;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

// Represents a user's saved favourite city
@Entity
@Table(name = "\"FavouriteCity\"")
public class FavouriteCity implements Serializable {

    private static final long serialVersionUID = 1L;

    // Auto-generated primary key
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "\"favouriteCityId\"")
    private Integer favouriteCityId;

    // Timestamp when the favourite city was added
    @Column(name = "\"createdOn\"")
    private Timestamp createdOn;

    // Many-to-one relationship with City
    @ManyToOne
    @JsonManagedReference("city-favourites")
    @JoinColumn(name = "\"cityId\"")
    private City city;

    // Many-to-one relationship with User
    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "\"userId\"")
    private User user;

    // No-argument constructor
    public FavouriteCity() {
    }

    public Integer getFavouriteCityId() {
        return favouriteCityId;
    }

    public void setFavouriteCityId(Integer favouriteCityId) {
        this.favouriteCityId = favouriteCityId;
    }

    public Timestamp getCreatedOn() {
        return createdOn;
    }

    public void setCreatedOn(Timestamp createdOn) {
        this.createdOn = createdOn;
    }

    public City getCity() {
        return city;
    }

    public void setCity(City city) {
        this.city = city;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    @Override
    public String toString() {
        return "FavouriteCity [favouriteCityId="
                + favouriteCityId
                + ", createdOn=" + createdOn + "]";
    }
}