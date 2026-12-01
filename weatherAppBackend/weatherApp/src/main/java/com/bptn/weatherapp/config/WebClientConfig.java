package com.bptn.weatherapp.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

import com.bptn.weatherapp.provider.ResourceProvider;

/** Configures the WebClient used to call the weather API. */
@Configuration
public class WebClientConfig {

    @Autowired
    ResourceProvider provider;

    /** Builds a WebClient with the configured weather API base URL. */
    @Bean
    WebClient webClient() {
        return WebClient.builder().baseUrl(this.provider.getApiBaseUrl()).build();
    }
}
