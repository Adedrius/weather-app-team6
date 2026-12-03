import { useEffect, useRef, useState } from "react";

// Import the AI service and shared activity configuration.
// Sharing these constants keeps the UI and validation rules consistent.
import {
  getActivityAdvice,
  ACTIVITY_GROUPS,
  DURATIONS,
  INTENSITIES,
} from "../services/activityAdvisorService";

// Receives weather data and its source from WeatherAiAssistant.
export default function ActivityPlanChecker({
  weather,
  source = "live",
}) {
  // Store the user's selected activity preferences.
  const [activity, setActivity] = useState("Running");
  const [duration, setDuration] = useState(30);
  const [intensity, setIntensity] = useState("Moderate");

  // Store the validated AI-generated activity analysis.
  const [advice, setAdvice] = useState(null);

  // Track whether an API request is currently in progress.
  const [loading, setLoading] = useState(false);

  // Store user-friendly error messages.
  const [error, setError] = useState("");

  // Store the active request controller without triggering a re-render.
  const requestRef = useRef(null);

  // Determine whether usable weather data is available.
  const hasWeather =
    weather &&
    typeof weather === "object" &&
    !Array.isArray(weather) &&
    Object.keys(weather).length > 0;

  // Reset previous results whenever weather or activity preferences change.
  // This prevents outdated recommendations from remaining visible.
  useEffect(() => {
    setAdvice(null);
    setError("");
    setLoading(false);

    // Cancel pending requests when dependencies change
    // or when the component is removed from the interface.
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [weather, source, activity, duration, intensity]);

  /**
   * Requests an AI-generated activity assessment.
   * Also used by the retry button when a previous request fails.
   */
  const handleAnalyze = async () => {
    // Prevent duplicate requests using both state and the request reference.
    if (loading || requestRef.current) return;

    // Ensure weather data exists before requesting analysis.
    if (!hasWeather) {
      setError("Weather data is unavailable.");
      return;
    }

    // Create a controller for cancelling the current request.
    const controller = new AbortController();
    requestRef.current = controller;

    // Activate loading and remove previous results and errors.
    setLoading(true);
    setError("");
    setAdvice(null);

    try {
      // Pass weather data and user preferences to the AI service.
      const result = await getActivityAdvice({
        weather,
        source,
        activity,
        duration,
        intensity,
        signal: controller.signal,
      });

      // Display results only if this is still the active request.
      if (
        !controller.signal.aborted &&
        requestRef.current === controller
      ) {
        setAdvice(result);
      }

    } catch (err) {
      // Ignore intentionally cancelled or outdated requests.
      if (
        controller.signal.aborted ||
        err.name === "AbortError" ||
        requestRef.current !== controller
      ) {
        return;
      }

      // Display timeout, validation, network or API errors.
      setError(
        err.message || "Unable to analyze activity. Please try again."
      );

    } finally {
      // Clear loading only for the currently active request.
      // Older requests must not interfere with newer requests.
      if (requestRef.current === controller) {
        setLoading(false);
        requestRef.current = null;
      }
    }
  };

  // Allow users to manually cancel an ongoing analysis.
  const handleCancel = () => {
    requestRef.current?.abort();
    requestRef.current = null;

    setLoading(false);
    setError("");
  };

  // Restore the default activity preferences and clear existing results.
  const handleReset = () => {
    requestRef.current?.abort();
    requestRef.current = null;

    setActivity("Running");
    setDuration(30);
    setIntensity("Moderate");
    setAdvice(null);
    setError("");
    setLoading(false);
  };

  // Return a text color based on the activity suitability score.
  // Green: favourable, amber: moderate, red: unfavourable.
  const getScoreColor = (score) => {
    if (score >= 7) return "text-green-600";
    if (score >= 4) return "text-amber-600";
    return "text-red-600";
  };

  // Return the corresponding color for the suitability progress bar.
  const getProgressColor = (score) => {
    if (score >= 7) return "bg-green-500";
    if (score >= 4) return "bg-amber-500";
    return "bg-red-500";
  };

  // Reusable function for displaying AI-generated recommendation lists.
  const renderList = (title, items) => {
    // Do not display empty recommendation sections.
    if (!items?.length) return null;

    return (
      <div className="rounded-lg border border-purple-100 bg-white p-3">
        <h4 className="mb-2 text-sm font-semibold text-purple-800">
          {title}
        </h4>

        {/* Convert each recommendation into a bullet point. */}
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    // Main container styled to match the shared AI Weather Assistant.
    <div className="space-y-4 rounded-xl border border-purple-200 bg-purple-50 p-4">

      {/* Feature heading and reset button */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-purple-800">
            Weather Activity & Plan Checker
          </h3>

          <p className="mt-1 text-sm text-gray-600">
            Analyze how weather conditions may affect your
            outdoor activity throughout the year.
          </p>
        </div>

        {/* Restore the default activity preferences. */}
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-medium text-purple-700 hover:bg-purple-100"
        >
          Reset
        </button>
      </div>

      {/* Warn users when weather data is unavailable. */}
      {!hasWeather && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700"
        >
          Weather data is unavailable. Search for a city
          before requesting activity recommendations.
        </div>
      )}

      {/* Identify historical weather assessments. */}
      {source === "history" && (
        <div className="rounded-lg border border-purple-200 bg-white p-3 text-xs text-purple-700">
          This analysis uses a saved weather snapshot,
          not current weather conditions.
        </div>
      )}

      {/* Seasonal activity selection section */}
      <div>
        <h4 className="mb-3 block text-sm font-medium text-gray-700">
          Select Activity
        </h4>

        <div className="space-y-4">

          {/* Iterate through each seasonal activity group. */}
          {ACTIVITY_GROUPS.map((group) => (
            <div key={group.season}>

              {/* Display the season heading. */}
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-purple-700">
                {group.season}
              </h4>

              <div className="flex flex-wrap gap-2">

                {/* Generate a selectable button for each activity. */}
                {group.activities.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={activity === item}
                    onClick={() => setActivity(item)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      activity === item
                        ? "border-purple-600 bg-purple-600 text-white"
                        : "border-purple-200 bg-white text-purple-700 hover:bg-purple-100"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Responsive grid for duration and intensity inputs. */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* Activity duration dropdown */}
        <label className="text-sm font-medium text-gray-700">
          Duration

          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-purple-200 bg-white p-2"
          >
            {/* Generate options using the shared duration constants. */}
            {DURATIONS.map((item) => (
              <option key={item} value={item}>
                {item} minutes
              </option>
            ))}
          </select>
        </label>

        {/* Physical intensity dropdown */}
        <label className="text-sm font-medium text-gray-700">
          Intensity

          <select
            value={intensity}
            onChange={(e) => setIntensity(e.target.value)}
            className="mt-1 w-full rounded-lg border border-purple-200 bg-white p-2"
          >
            {/* Generate options using the shared intensity constants. */}
            {INTENSITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Submit activity preferences for AI analysis. */}
      <button
        type="button"
        onClick={handleAnalyze}
        disabled={loading || !hasWeather}
        aria-busy={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {/* Display an animated loading indicator during API requests. */}
        {loading && (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
          />
        )}

        {/* Dynamically update the button text. */}
        {loading
          ? "Analyzing weather conditions..."
          : "Check Activity Suitability"}
      </button>

      {/* Display request progress and a manual cancellation option. */}
      {loading && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-purple-200 bg-white p-3"
        >
          <p className="text-xs text-gray-600">
            Generating your personalized activity assessment.
          </p>

          <button
            type="button"
            onClick={handleCancel}
            className="rounded-md border border-purple-200 px-3 py-1 text-xs font-medium text-purple-700 hover:bg-purple-100"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Display user-friendly errors and provide a retry option. */}
      {error && (
        <div
          role="alert"
          className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || !hasWeather}
            className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Display the analysis dashboard only when valid results exist. */}
      {advice && (
        <div className="space-y-3" aria-live="polite">

          {/* Display the preferences used to generate the analysis. */}
          <div className="flex flex-wrap gap-2">
            {[activity, `${duration} minutes`, `${intensity} intensity`].map(
              (item) => (
                <span
                  key={item}
                  className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700"
                >
                  {item}
                </span>
              )
            )}
          </div>

          {/* Activity suitability score and weather assessment */}
          <div className="rounded-lg border border-purple-100 bg-white p-4">
            <p className="text-sm font-medium text-gray-500">
              Activity Suitability
            </p>

            <div className="mt-2 flex items-center gap-3">

              {/* Apply dynamic text color based on the score. */}
              <span
                className={`text-3xl font-bold ${getScoreColor(
                  advice.suitabilityScore
                )}`}
              >
                {advice.suitabilityScore}/10
              </span>

              {/* Display the AI-generated assessment headline. */}
              <h4 className="font-semibold text-gray-800">
                {advice.headline}
              </h4>
            </div>

            {/* Visual representation of the suitability score. */}
            <div
              role="progressbar"
              aria-label="Activity suitability score"
              aria-valuemin={0}
              aria-valuemax={10}
              aria-valuenow={advice.suitabilityScore}
              className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200"
            >
              <div
                className={`h-full rounded-full ${getProgressColor(
                  advice.suitabilityScore
                )}`}
                style={{
                  // Convert the score out of 10 into a percentage.
                  width: `${advice.suitabilityScore * 10}%`,
                }}
              />
            </div>

            {/* Explain the suitability score. */}
            <p className="mt-3 text-sm text-gray-600">
              {advice.assessment}
            </p>
          </div>

          {/* Explain how weather may affect physical performance. */}
          <div className="rounded-lg border border-purple-100 bg-white p-3">
            <h4 className="mb-1 text-sm font-semibold text-purple-800">
              Performance Impact
            </h4>

            <p className="text-sm text-gray-600">
              {advice.performanceImpact}
            </p>
          </div>

          {/* Display potential weather-related hazards. */}
          {renderList("Potential Risks", advice.risks)}

          {/* Display recommendations for reducing identified risks. */}
          {renderList("Recommended Precautions", advice.precautions)}

          {/* Display suggested changes to the activity plan. */}
          {renderList("Activity Adjustments", advice.adjustments)}

          {/* Display an alternative activity when recommended. */}
          {advice.alternative && (
            <div className="rounded-lg border border-purple-100 bg-white p-3">
              <h4 className="mb-1 text-sm font-semibold text-purple-800">
                Alternative Activity
              </h4>

              <p className="text-sm text-gray-600">
                {advice.alternative}
              </p>
            </div>
          )}

          {/* Explain the limitations of AI-generated recommendations. */}
          <p className="text-xs italic text-gray-500">
            AI-generated guidance is advisory and does not
            guarantee safety. Check official weather alerts
            and local environmental conditions before
            starting outdoor activities.
          </p>
        </div>
      )}
    </div>
  );
}