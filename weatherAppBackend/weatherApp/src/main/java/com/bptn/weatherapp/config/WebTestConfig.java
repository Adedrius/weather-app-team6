package com.bptn.weatherapp.config;

import java.sql.SQLException;

import org.h2.tools.Server;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import com.bptn.weatherapp.provider.ResourceProvider;

/** Provides the TCP H2 server used by the test profile. */
@Configuration
@Profile("test")
public class WebTestConfig {

    @Autowired
    ResourceProvider resourceProvider;

    /** Starts the in-memory H2 server with the configured connection options. */
    @Bean(initMethod = "start", destroyMethod = "stop")
    Server inMemoryH2DatabaseServer() throws SQLException {
        return Server.createTcpServer(this.resourceProvider.getH2ServerParams());
    }
}
