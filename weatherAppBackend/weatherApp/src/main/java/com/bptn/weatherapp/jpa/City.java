package com.bptn.weatherapp.jpa;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

/** JPA entity for a city and its country and weather relationships. */
@Entity
@Table(name = "\"City\"")
public class City implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "\"cityId\"")
    private Integer cityId;

    @Column(precision = 38, scale = 4)
    private BigDecimal latitude;

    @Column(precision = 38, scale = 4)
    private BigDecimal longitude;

    private String name;

    private String timezone;

    @Column(name = "\"weatherCityId\"")
    private Integer weatherCityId;

    // The owning city-country relationship is serialized without recursion.
    @ManyToOne
    @JsonManagedReference
    @JoinColumn(name = "\"countryId\"")
    private Country country;

    // Weather records refer back to this city through the mapped relationship.
    @JsonBackReference
    @OneToMany(mappedBy = "city")
    private List<Weather> weathers = new ArrayList<>();

    // One-to-many relationship with favourite city records.
    @JsonBackReference("city-favourites")
    @OneToMany(mappedBy = "city")
    private List<FavouriteCity> favouriteCities = new ArrayList<>();

    public City() {
    }

    public Integer getCityId() {
        return cityId;
    }

    public void setCityId(Integer cityId) {
        this.cityId = cityId;
    }

    public BigDecimal getLatitude() {
        return latitude;
    }

    public void setLatitude(BigDecimal latitude) {
        this.latitude = latitude;
    }

    public BigDecimal getLongitude() {
        return longitude;
    }

    public void setLongitude(BigDecimal longitude) {
        this.longitude = longitude;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }

    public Integer getWeatherCityId() {
        return weatherCityId;
    }

    public void setWeatherCityId(Integer weatherCityId) {
        this.weatherCityId = weatherCityId;
    }

    public Country getCountry() {
        return country;
    }

    public void setCountry(Country country) {
        this.country = country;
    }

    public List<Weather> getWeathers() {
        return weathers;
    }

    public void setWeathers(List<Weather> weathers) {
        this.weathers = weathers;
    }

    // Getter and setter for favourite city records.
    public List<FavouriteCity> getFavouriteCities() {
        return favouriteCities;
    }

    public void setFavouriteCities(List<FavouriteCity> favouriteCities) {
        this.favouriteCities = favouriteCities;
    }

    @Override
    public String toString() {
        return "City [cityId=" + cityId
                + ", latitude=" + latitude
                + ", longitude=" + longitude
                + ", name=" + name
                + ", timezone=" + timezone
                + ", weatherCityId=" + weatherCityId + "]";
    }
}