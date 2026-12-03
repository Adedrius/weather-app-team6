// Reuse the existing weather normalization function from the Outfit Advisor.
// This avoids duplicating weather data processing logic.
import { buildWeatherSummary } from "./outfitAdvisorService";

// Local Vite proxy endpoint that forwards requests to OpenAI.
// The API key remains outside the browser-side application code.
const OPENAI_URL = "/api/activity-advisor";

// Specify the OpenAI model used to generate activity recommendations.
const DEFAULT_MODEL = "gpt-4o-mini";

/**
 * Generates an AI-powered outdoor activity assessment.
 *
 * @param {Object} weather - Weather data from the existing WeatherApp.
 * @param {string} source - Indicates live or historical weather data.
 * @param {string} activity - The selected outdoor activity.
 * @param {number} duration - Activity duration in minutes.
 * @param {string} intensity - Physical intensity of the activity.
 * @param {AbortSignal} signal - Optional signal for cancelling the request.
 * @returns {Promise<Object>} Structured AI-generated activity recommendations.
 */
export async function getActivityAdvice({
  weather,
  source = "live",
  activity = "Running",
  duration = 30,
  intensity = "Moderate",
  signal,
}) {
  // Convert the raw weather data into a standardized summary.
  // This provides OpenAI with relevant weather metrics.
  const summary = buildWeatherSummary(weather, source);

  // Define the system prompt using prompt engineering.
  // The system prompt establishes the AI's role, instructions,
  // feature boundaries and expected response structure.
  const systemPrompt = [

    // Define the AI's role and primary responsibilities.
    "You are an intelligent outdoor activity advisor.",
    "Evaluate the selected activity using the provided weather data, duration and intensity.",
    "Provide concise, practical and activity-specific recommendations.",
    "Rate weather suitability from 0 to 10.",

    // Establish support for activities across all four seasons.
    "Consider outdoor activities across all four seasons.",
    "Consider seasonal and activity-specific weather risks.",
    "Evaluate heat stress, wind chill, freezing temperatures and precipitation when relevant.",
    "Consider how temperature, humidity, wind and visibility may affect activity performance.",

    // Prevent the AI from making unsupported environmental assumptions.
    "Do not assume snow coverage, ice thickness, water temperature or trail conditions from weather data alone.",
    "Identify missing environmental information required to assess an activity safely.",
    "If critical safety information is missing, explain the uncertainty and avoid presenting conditions as safe.",

    // Provide instructions for season-specific activity assessments.
    "For winter activities, consider freezing temperatures, wind chill and reduced visibility.",
    "For water activities, consider wind, visibility and the absence of water-specific safety data.",
    "For fall activities, consider reduced daylight, wet surfaces and changing temperatures when relevant, without inventing missing data.",

    // Establish feature boundaries and data accuracy requirements.
    "Do not provide clothing, outfit or gear recommendations.",
    "Do not invent missing weather data or forecasts.",
    "Treat historical weather as a recorded snapshot, not current conditions.",

    // Establish safety requirements for generated recommendations.
    "A suitability score is advisory and does not guarantee safety.",
    "Recommend postponing outdoor activities when conditions are dangerous.",
    "Suggest an appropriate alternative when conditions are unfavourable.",

    // Define the expected JSON response structure.
    // Structured responses allow individual values to be displayed
    // in separate sections of the React interface.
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

  // Construct the user prompt by combining activity preferences
  // with the normalized weather data.
  const userPrompt = JSON.stringify({
    activity,
    durationMinutes: Number(duration),
    intensity,
    weather: summary,
  });

  // Send an asynchronous POST request to the local Vite proxy.
  // The proxy forwards the request to OpenAI's Chat Completions API
  // and adds the private API key to the authorization header.
  const response = await fetch(OPENAI_URL, {
    method: "POST",

    // Specify that the request body contains JSON data.
    headers: {
      "Content-Type": "application/json",
    },

    // Convert the request configuration into a JSON string.
    body: JSON.stringify({

      // Select the OpenAI model.
      model: DEFAULT_MODEL,

      // Use a lower temperature to encourage consistent responses.
      temperature: 0.3,

      // Request a JSON object instead of an unstructured text response.
      response_format: { type: "json_object" },

      // Provide the system instructions and user-specific information.
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
    }),

    // Allow the request to be cancelled by the React component.
    signal,
  });

  // Check whether OpenAI returned a successful HTTP response.
  // Handle errors such as invalid credentials, rate limits or quota issues.
  if (!response.ok) {
    // Create a fallback error message using the HTTP status code.
    let errorDetail = `OpenAI request failed (${response.status})`;

    try {
      // Attempt to extract a more descriptive error from OpenAI.
      const errorData = await response.json();

      errorDetail = errorData?.error?.message || errorDetail;
    } catch {
      // Retain the fallback message if the error body is not valid JSON.
    }

    // Pass the error to the React component for display.
    throw new Error(errorDetail);
  }

  // Convert the successful HTTP response into a JavaScript object.
  const data = await response.json();

  // Extract the generated message from OpenAI's response structure.
  // Optional chaining prevents errors when nested properties are missing.
  const rawContent = data?.choices?.[0]?.message?.content;

  // Reject empty AI responses before attempting to parse them.
  if (!rawContent) {
    throw new Error("OpenAI returned an empty activity analysis.");
  }

  // Declare a variable to store the parsed AI-generated JSON.
  let parsed;

  try {
    // Convert the generated JSON string into a JavaScript object.
    parsed = JSON.parse(rawContent);
  } catch {
    // Handle malformed JSON responses.
    throw new Error("Could not parse the AI activity analysis.");
  }

  // Extract the activity suitability score for validation.
  const score = parsed?.suitabilityScore;

  // Ensure the score is a finite number within the expected range.
  // This prevents invalid values from being displayed in the UI.
  if (
    typeof score !== "number" ||
    !Number.isFinite(score) ||
    score < 0 ||
    score > 10
  ) {
    throw new Error("OpenAI returned an invalid suitability score.");
  }

  // Normalize recommendation arrays before returning them to React.
  // Remove non-string values and empty strings.
  // Return an empty array if the supplied value is not an array.
  const normalizeList = (items) =>
    Array.isArray(items)
      ? items.filter(
          (item) => typeof item === "string" && item.trim()
        )
      : [];

  // Return a standardized object containing the AI-generated analysis.
  // Default values prevent missing properties from appearing as undefined.
  return {

    // Round the suitability score to a whole number.
    suitabilityScore: Math.round(score),

    // Provide the main assessment headline and explanation.
    headline: parsed.headline || "Activity Analysis",
    assessment: parsed.assessment || "",

    // Explain the expected impact on physical performance.
    performanceImpact: parsed.performanceImpact || "",

    // Return validated recommendation lists.
    risks: normalizeList(parsed.risks),
    precautions: normalizeList(parsed.precautions),
    adjustments: normalizeList(parsed.adjustments),

    // Provide an alternative activity when appropriate.
    alternative: parsed.alternative || "",
  };
}