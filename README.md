
# AI Activity Advisor

## Overview

The AI Activity Advisor is an intelligent feature integrated into WeatherApp that provides personalized activity recommendations based on current weather conditions.

By leveraging the OpenAI API, the feature transforms raw weather data into practical, actionable suggestions, helping users make informed decisions about their daily activities.

## Features

- AI-generated activity recommendations.
- Recommendations based on current weather conditions.
- Context-aware analysis of temperature, humidity, wind speed, and weather conditions.
- Integration with the existing WeatherApp interface.
- API key management through environment variables.
- API request forwarding through a Vite proxy.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend interface |
| JavaScript | Application logic |
| Tailwind CSS | UI styling |
| OpenAI API | AI-generated recommendations |
| Vite | Development server and API proxy |
| OpenWeatherMap API | Weather data |

## How It Works

1. The user searches for a city within WeatherApp.
2. The application retrieves the current weather information.
3. The relevant weather data is used to construct an AI prompt.
4. The request is forwarded through the Vite proxy to the OpenAI API.
5. The AI analyzes the weather conditions and generates activity recommendations.
6. The recommendations are displayed within the WeatherApp interface.

## Architecture

```text
WeatherApp Frontend
        |
        v
Current Weather Data
        |
        v
AI Activity Advisor
        |
        v
Vite API Proxy
        |
        v
OpenAI API
        |
        v
Activity Recommendations
        |
        v
WeatherApp Interface
```

## API Integration

The application communicates with the OpenAI Chat Completions API through the following proxy endpoint:

```text
/api/activity-advisor
```

The Vite proxy forwards requests to:

```text
https://api.openai.com/v1/chat/completions
```

This approach avoids directly embedding the OpenAI API key in frontend components.

## Environment Configuration

To enable the AI Activity Advisor:

1. Obtain an API key from the OpenAI platform.
2. Create a `.env` file in the frontend project directory.
3. Configure the OpenAI API key using the environment variable expected by `vite.config.js`.
4. Restart the frontend development server.

Never commit API keys or `.env` files to GitHub.

## Running the Application

Ensure the WeatherApp backend is running before starting the frontend.

Install frontend dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Open the application, search for a city, and use the AI Activity Advisor to receive weather-based recommendations.

## Example Use Cases

- Determining whether weather conditions are suitable for outdoor activities.
- Receiving exercise and running recommendations.
- Planning daily activities around weather conditions.
- Identifying suitable indoor alternatives during unfavorable weather.
- Making more informed weather-related decisions.

## Security Considerations

- API credentials are managed through environment variables.
- Sensitive credentials should never be committed to version control.
- The Vite proxy is intended for local development.
- A production deployment should route OpenAI requests through a secured backend service.

## Limitations

- Requires an active internet connection.
- Requires a valid OpenAI API key.
- Recommendations depend on the accuracy of the retrieved weather data.
- OpenAI API usage may incur additional costs.
- AI-generated recommendations should not replace official weather warnings.

## Future Improvements

- Personalized recommendations based on user preferences.
- Activity recommendations based on future weather forecasts.
- Integration with severe weather alerts.
- Backend-based AI integration for production deployment.
- Recommendation caching to reduce API costs.

## Conclusion

The AI Activity Advisor enhances WeatherApp by combining real-time weather information with generative artificial intelligence, transforming a traditional weather application into a more interactive and practical decision-making tool.


## Research and References

The following technical resources support the implementation
of the AI Activity Advisor feature:

- [OpenAI API Documentation](https://platform.openai.com/docs/overview) – Generative AI integration.
- [OpenAI Chat Completions API](https://platform.openai.com/docs/api-reference/chat) – AI request and response handling.
- [OpenAI Prompt Engineering](https://platform.openai.com/docs/guides/prompt-engineering) – Structuring effective AI prompts.
- [Vite Proxy Configuration](https://vite.dev/config/server-options.html#server-proxy) – API request forwarding.
- [Vite Environment Variables](https://vite.dev/guide/env-and-mode) – Environment configuration and credential management.
- [React Documentation](https://react.dev/) – Frontend component development.
- [Tailwind CSS Documentation](https://tailwindcss.com/docs) – User interface styling.
- [OpenWeatherMap API Documentation](https://openweathermap.org/api) – Weather data integration.
- [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) – HTTP requests and response handling.
