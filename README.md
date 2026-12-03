# WeatherApp

WeatherApp is a team capstone project built by Tolu, Ade, and Richmond Asante. It lets users look up current weather by city, revisit saved weather observations, and use AI for outfit, activity, and weather history guidance.

## Individual AI Contributions

| Feature | Developer | Where to find it | What it does |
| --- | --- | --- | --- |
| Outfit & Gear Planner | Tolu | AI Weather Assistant → Outfit & Gear Planner | Suggests clothing and gear based on current weather and the user's plans. |
| Weather Activity Checker | Ade | AI Weather Assistant → Weather Activity Checker | Uses current weather to advise on a planned activity. |
| Weather History Summary | Richmond Asante | History → Summarize History | Summarizes saved weather observations for one city or all cities. With multiple readings, it can report temperature ranges and compare conditions. |

## Project Structure

| Folder | Contents |
| --- | --- |
| [`weatherAppBackend/weatherApp`](weatherAppBackend/weatherApp) | Spring Boot API and PostgreSQL integration |
| [`weatherAppFrontend/weather-app-frontend`](weatherAppFrontend/weather-app-frontend) | React frontend and Vite development server |

## Prerequisites

- JDK 17
- Node.js and npm
- Access to a PostgreSQL database with the WeatherApp schema installed
- A weather provider API key for current weather
- An OpenAI API key for the AI features

## Run Locally

### 1. Configure and Start the Backend

The backend defaults to the `prod` Spring profile and validates the PostgreSQL schema on startup. Use the team's configured database or a PostgreSQL database with the WeatherApp schema already installed.

Set these variables in your backend run configuration or in the terminal that starts Spring Boot.

| Variable | Purpose |
| --- | --- |
| `WEATHER_DB_URL` | PostgreSQL JDBC URL, such as `jdbc:postgresql://<host>:5432/<database>` |
| `WEATHER_DB_USERNAME` | PostgreSQL username |
| `WEATHER_DB_PASSWORD` | PostgreSQL password |
| `WEATHER_JWT_SECRET` | Secret used to sign login tokens |
| `WEATHER_API_KEY` | API key for fetching weather data |
| `WEATHER_MAIL_USERNAME` | SMTP username for email verification and password reset |
| `WEATHER_MAIL_PASSWORD` | SMTP password or app password for those email flows |

**IntelliJ IDEA:** Open `weatherAppBackend/weatherApp` as a Maven project. In **Run → Edit Configurations**, select the WeatherApp configuration, set the environment variables, and run it with JDK 17.

**Eclipse:** Import `weatherAppBackend/weatherApp` as an existing Maven project. In **Run → Run Configurations**, select the WeatherApp Java Application or Spring Boot configuration, add the variables in the **Environment** tab, and run it with JDK 17.

**PowerShell:** Set the backend variables in your PowerShell session. From the repository root, run the following in the same session:

```powershell
cd .\weatherAppBackend\weatherApp
.\mvnw.cmd spring-boot:run
```

The backend listens on `http://localhost:8080`.

### 2. Configure and Start the Frontend

Open a separate PowerShell terminal at the repository root:

```powershell
cd .\weatherAppFrontend\weather-app-frontend
npm ci
if (-not (Test-Path .env.local)) {
    Copy-Item .env.example .env.local
}
```

Open `.env.local` in the frontend folder and set `OPENAI_API_KEY` to your own OpenAI key. Keep `.env.local` and actual credential values out of Git.

Start Vite from the frontend folder:

```powershell
npm run dev
```

Open the local URL printed by Vite. If you change `.env.local`, restart Vite to load the new value.

### 3. Try the AI Features

- Search for a city and open **Outfit & Gear Planner** or **Weather Activity Checker** in the **AI Weather Assistant**.
- Sign in and open **History**. Choose a city or **All cities**, then click **Summarize History**.

The Vite development server uses `OPENAI_API_KEY` for the AI requests. The Spring Boot backend uses `WEATHER_API_KEY` to fetch weather data.

## References

- [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses)