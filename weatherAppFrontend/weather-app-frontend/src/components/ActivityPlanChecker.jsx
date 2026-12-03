import { useEffect, useRef, useState } from "react";
import { getActivityAdvice } from "../services/activityAdvisorService";

// Group outdoor activities by season to organize the selection interface.
// Users can select any activity regardless of the current season.
const ACTIVITY_GROUPS = [
  {
    season: "Year-Round",
    activities: ["Running", "Walking", "Hiking", "Cycling"],
  },
  {
    season: "Spring & Summer",
    activities: [
      "Soccer",
      "Golf",
      "Tennis",
      "Basketball",
      "Swimming",
      "Kayaking",
    ],
  },
  {
    season: "Fall",
    activities: ["Trail Running", "Mountain Biking", "Camping"],
  },
  {
    season: "Winter",
    activities: [
      "Ice Skating",
      "Skiing",
      "Snowboarding",
      "Snowshoeing",
      "Cross-Country Skiing",
      "Ice Hockey",
    ],
  },
];

// Define the available activity durations in minutes.
const DURATIONS = [15, 30, 60, 90, 120];

// Define the available physical intensity levels.
const INTENSITIES = ["Low", "Moderate", "High"];

// Receives weather data and its source from WeatherAiAssistant.
// The source identifies whether the weather is live or historical.
export default function ActivityPlanChecker({
  weather,
  source = "live",
}) {
  // Store the user's selected activity preferences.
  const [activity, setActivity] = useState("Running");
  const [duration, setDuration] = useState(30);
  const [intensity, setIntensity] = useState("Moderate");

  // Store the AI-generated activity analysis.
  const [advice, setAdvice] = useState(null);

  // Track whether an OpenAI API request is in progress.
  const [loading, setLoading] = useState(false);

  // Store error messages when an API request fails.
  const [error, setError] = useState("");

  // Store the active AbortController without triggering a re-render.
  // This allows ongoing API requests to be cancelled.
  const requestRef = useRef(null);

  // Reset previous results whenever weather data or user preferences change.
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

  // Handle the user's request for an AI-generated activity assessment.
  const handleAnalyze = async () => {
    // Prevent requests without weather data or duplicate requests.
    if (!weather || loading) return;

    // Create a controller to support cancellation of this request.
    const controller = new AbortController();
    requestRef.current = controller;

    // Activate the loading state and clear previous results.
    setLoading(true);
    setError("");
    setAdvice(null);

    try {
      // Pass weather data and user preferences to the AI service.
      // Await the structured response returned by OpenAI.
      const result = await getActivityAdvice({
        weather,
        source,
        activity,
        duration,
        intensity,
        signal: controller.signal,
      });

      // Only display the result if the request was not cancelled.
      if (!controller.signal.aborted) {
        setAdvice(result);
      }
    } catch (err) {
      // Display an error only if the request failed without cancellation.
      if (!controller.signal.aborted) {
        setError(err.message || "Unable to analyze activity.");
      }
    } finally {
      // Clear the loading state only for the currently active request.
      // This prevents older requests from interfering with newer ones.
      if (requestRef.current === controller) {
        setLoading(false);
        requestRef.current = null;
      }
    }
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

  // Reusable function for rendering AI-generated recommendation lists.
  // Used for potential risks, precautions and activity adjustments.
  const renderList = (title, items) => {
    // Do not render an empty recommendation section.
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

      {/* Feature title and description */}
      <div>
        <h3 className="font-semibold text-purple-800">
          Weather Activity & Plan Checker
        </h3>

        <p className="mt-1 text-sm text-gray-600">
          Analyze how weather conditions may affect your
          outdoor activity throughout the year.
        </p>
      </div>

      {/* Seasonal activity selection section */}
      <div>
        <label className="mb-3 block text-sm font-medium text-gray-700">
          Select Activity
        </label>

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
            {/* Generate duration options from the predefined array. */}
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
            {/* Generate intensity options from the predefined array. */}
            {INTENSITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Submit the user's activity preferences for AI analysis. */}
      {/* Disable the button while loading or when weather is unavailable. */}
      <button
        type="button"
        onClick={handleAnalyze}
        disabled={loading || !weather}
        className="w-full rounded-lg bg-purple-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {/* Dynamically update the button text during an API request. */}
        {loading
          ? "Analyzing weather conditions..."
          : "Check Activity Suitability"}
      </button>

      {/* Conditionally display an error message when a request fails. */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Display the analysis dashboard only when AI results exist. */}
      {advice && (
        <div className="space-y-3" aria-live="polite">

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
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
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

            {/* Display the AI's explanation of the suitability score. */}
            <p className="mt-3 text-sm text-gray-600">
              {advice.assessment}
            </p>
          </div>

          {/* Explain how weather conditions may affect performance. */}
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

          {/* Display suggested changes to duration, intensity or location. */}
          {renderList("Activity Adjustments", advice.adjustments)}

          {/* Display an alternative activity when one is recommended. */}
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

          {/* Inform users about the limitations of AI-generated guidance. */}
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