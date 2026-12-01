package com.bptn.weatherapp.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.bptn.weatherapp.jpa.Weather;
import com.bptn.weatherapp.jpa.User;

public interface WeatherRepository extends JpaRepository<Weather, Integer> {

    List<Weather> findFirst10ByUserOrderByWeatherIdDesc(User user);
}