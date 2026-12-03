const OPENAI_CHAT_COMPLETIONS_URL = "/api/activity-advisor";
const DEFAULT_MODEL = "gpt-4o-mini";

/**
 * Normalizes raw weather card data into a clean payload for the AI prompt.
 */
export function buildWeatherSummary(weather = {}, source = "live") {
  const cityObj = weather?.city ?? {};
  const cityName = cityObj?.name ?? weather?.cityName ?? "Unknown Location";
  const countryCode = cityObj?.country?.countryCode ?? weather?.countryCode ?? "";
  const locationLabel = countryCode ? `${cityName}, ${countryCode}` : cityName;

  const visibilityKm = Number.isFinite(Number(weather?.visibility))
      ? `${(Number(weather.visibility) / 1000).toFixed(1)} km`
      : "N/A";

  return {
    source,
    location: locationLabel,
    updatedOn: weather?.updatedOn ?? "N/A",
    tempC: Number.isFinite(Number(weather?.temp))
        ? Math.round(Number(weather.temp))
        : null,
    feelsLikeC: Number.isFinite(Number(weather?.feelsLike))
        ? Math.round(Number(weather.feelsLike))
        : null,
    tempMinC: Number.isFinite(Number(weather?.tempMin))
        ? Math.round(Number(weather.tempMin))
        : null,
    tempMaxC: Number.isFinite(Number(weather?.tempMax))
        ? Math.round(Number(weather.tempMax))
        : null,
    condition: weather?.description ?? "N/A",
    cloudinessPct: weather?.cloudsAll ?? "N/A",
    humidityPct: weather?.humidity ?? "N/A",
    windSpeedMs: weather?.windSpeed ?? "N/A",
    windDirectionDeg: weather?.windDirection ?? "N/A",
    visibility: visibilityKm,
    pressureHpa: weather?.pressure ?? "N/A",
  };
}

/**
 * Generates outfit and daily gear advice through the Vite development proxy.
 * Supports both preset vibes and custom user questions.
 */
export async function getOutfitAndGearAdvice({
                                               weather,
                                               source = "live",
                                               vibe = "Everyday / Commute",
                                               customNote = "",
                                               signal,
                                             }) {
  const summary = buildWeatherSummary(weather, source);
  const trimmedNote = customNote.trim();

  const systemPrompt = [
    "You are a practical Smart Outfit & Daily Gear Advisor.",
    "Given weather data, an optional preset vibe, and an optional custom user question or plan, give concise, actionable advice.",
    "If a customUserRequest is provided, prioritize answering that exact scenario while factoring in the weather metrics.",
    "Return valid JSON only with this exact shape:",
    '{ "headline": string, "outfit": string[], "gear": string[], "tip": string }',
    "Keep each item in outfit and gear under 10 words and grounded in the provided weather metrics.",
  ].join(" ");

  const userPrompt = JSON.stringify({
    vibe: trimmedNote ? `${vibe} (custom request overrides if different)` : vibe,
    customUserRequest: trimmedNote || null,
    weather: summary,
  });

  // The Vite proxy attaches the API key on the server.
  const response = await fetch(OPENAI_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
    signal,
  });

  if (!response.ok) {
    let errorDetail = `OpenAI request failed (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) {
        errorDetail = errJson.error.message;
      }
    } catch {
      // Keep the HTTP status message if the response body is not JSON.
    }
    throw new Error(errorDetail);
  }

  const data = await response.json();
  const rawContent = data?.choices?.[0]?.message?.content;

  if (!rawContent) {
    throw new Error("OpenAI returned an empty recommendation.");
  }

  let parsed;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error("Could not parse the AI recommendation response.");
  }

  return {
    headline: typeof parsed.headline === "string" ? parsed.headline : "Weather-Ready Look",
    outfit: Array.isArray(parsed.outfit) ? parsed.outfit.filter(Boolean) : [],
    gear: Array.isArray(parsed.gear) ? parsed.gear.filter(Boolean) : [],
    tip: typeof parsed.tip === "string" ? parsed.tip : "",
  };
}