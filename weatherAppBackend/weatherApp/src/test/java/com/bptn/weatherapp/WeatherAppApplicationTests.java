package com.bptn.weatherapp;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(properties = {
		"jwt.secret=test-only-signing-key-that-is-at-least-sixty-four-characters-long-for-local-context-tests",
		"api.key=test-api-key"
})
@ActiveProfiles("test")
class WeatherAppApplicationTests {

	@Test
	void contextLoads() {
	}

}
