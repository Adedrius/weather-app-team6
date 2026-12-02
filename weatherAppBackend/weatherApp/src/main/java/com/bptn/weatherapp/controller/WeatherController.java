package com.bptn.weatherapp.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bptn.weatherapp.jpa.Weather;
import com.bptn.weatherapp.service.WeatherService;

import tools.jackson.core.JacksonException;

@CrossOrigin
@RestController
@RequestMapping("/weathers")
public class WeatherController {

    final Logger logger = LoggerFactory.getLogger(this.getClass());

    @Autowired
    WeatherService weatherService;

    // Retrieves weather data and optionally saves it.
    @GetMapping("/{city}/{save}")
    public Weather getWeather(
            @PathVariable("city") String city,
            @PathVariable("save") boolean save)
            throws JacksonException {

        logger.debug("City: {}, Save: {}", city, save);

        return this.weatherService.getWeather(city, save);
    }

    // Retrieves the authenticated user's latest 10 weather records.
    @GetMapping
    public List<Weather> getWeather() {

        logger.debug("Retrieving weather list");

        return this.weatherService.getWeathers();
    }
}