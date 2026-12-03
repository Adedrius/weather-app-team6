import { buildWeatherSummary } from "./outfitAdvisorService";

const OPENAI_URL = "/api/activity-advisor";
const DEFAULT_MODEL = "gpt-4o-mini";

export async function getActivityAdvice({
  weather,
  source = "live",
  activity = "Running",
  duration = 30,
  intensity = "Moderate",
  signal,
}) {
  const summary = buildWeatherSummary(weather, source);

  // Define the AI's role and response structure.
  const systemPrompt = [
    "You are an intelligent outdoor activity advisor.",
    "Evaluate the selected activity using the provided weather data, duration and intensity.",
    "Provide concise, practical and activity-specific recommendations.",
    "Rate weather suitability from 0 to 10.",
    "Do not provide clothing, outfit or gear recommendations.",
    "Do not invent missing weather data or forecasts.",
    "Treat historical weather as a recorded snapshot, not current conditions.",
    "A suitability score is advisory and does not guarantee safety.",
    "Recommend postponing outdoor activities when conditions are dangerous.",
    "Return valid JSON only with this exact structure:",
    `{
      "suitabilityScore": number,
      "headline": string,
      "assessment": string,
      "performanceImpact": string,
      "risks": string[],
      "precautions": string[],
      "adjustments": string[],
      "alternative": string
    }`,
  ].join(" ");

  // Combine user preferences with existing weather data.
  const userPrompt = JSON.stringify({
    activity,
    durationMinutes: Number(duration),
    intensity,
    weather: summary,
  });

  // Send the analysis request to OpenAI through the local proxy.
  const response = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
    signal,
  });

  // Handle unsuccessful API requests.
  if (!response.ok) {
    let errorDetail = `OpenAI request failed (${response.status})`;

    try {
      const errorData = await response.json();
      errorDetail = errorData?.error?.message || errorDetail;
    } catch {
      // Retain the default error message.
    }

    throw new Error(errorDetail);
  }

  const data = await response.json();
  const rawContent = data?.choices?.[0]?.message?.content;

  if (!rawContent) {
    throw new Error("OpenAI returned an empty activity analysis.");
  }

  // Convert the AI response into a JavaScript object.
  let parsed;

  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error("Could not parse the AI activity analysis.");
  }

  const score = parsed?.suitabilityScore;

  if (
    typeof score !== "number" ||
    !Number.isFinite(score) ||
    score < 0 ||
    score > 10
  ) {
    throw new Error("OpenAI returned an invalid suitability score.");
  }

  const normalizeList = (items) =>
    Array.isArray(items)
      ? items.filter(
          (item) => typeof item === "string" && item.trim()
        )
      : [];

  // Return normalized data for the Activity Checker UI.
  return {
    suitabilityScore: Math.round(score),
    headline: parsed.headline || "Activity Analysis",
    assessment: parsed.assessment || "",
    performanceImpact: parsed.performanceImpact || "",
    risks: normalizeList(parsed.risks),
    precautions: normalizeList(parsed.precautions),
    adjustments: normalizeList(parsed.adjustments),
    alternative: parsed.alternative || "",
  };
}