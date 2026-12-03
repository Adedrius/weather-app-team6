import { useEffect, useRef, useState } from "react";
import { getActivityAdvice } from "../services/activityAdvisorService";

const ACTIVITIES = [
  "Running",
  "Cycling",
  "Hiking",
  "Soccer",
  "Walking",
  "Golf",
];

const DURATIONS = [15, 30, 60, 90, 120];
const INTENSITIES = ["Low", "Moderate", "High"];

export default function ActivityPlanChecker({
  weather,
  source = "live",
}) {
  const [activity, setActivity] = useState("Running");
  const [duration, setDuration] = useState(30);
  const [intensity, setIntensity] = useState("Moderate");

  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestRef = useRef(null);

  // Reset analysis when weather or activity preferences change.
  useEffect(() => {
    setAdvice(null);
    setError("");
    setLoading(false);

    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [weather, source, activity, duration, intensity]);

  // Request AI-generated activity analysis.
  const handleAnalyze = async () => {
    if (!weather || loading) return;

    const controller = new AbortController();
    requestRef.current = controller;

    setLoading(true);
    setError("");
    setAdvice(null);

    try {
      const result = await getActivityAdvice({
        weather,
        source,
        activity,
        duration,
        intensity,
        signal: controller.signal,
      });

      if (!controller.signal.aborted) {
        setAdvice(result);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err.message || "Unable to analyze activity.");
      }
    } finally {
      if (requestRef.current === controller) {
        setLoading(false);
        requestRef.current = null;
      }
    }
  };

  // Determine suitability score styling.
  const getScoreColor = (score) => {
    if (score >= 7) return "text-green-600";
    if (score >= 4) return "text-amber-600";
    return "text-red-600";
  };

  const getProgressColor = (score) => {
    if (score >= 7) return "bg-green-500";
    if (score >= 4) return "bg-amber-500";
    return "bg-red-500";
  };

  const renderList = (title, items) => {
    if (!items?.length) return null;

    return (
      <div className="rounded-lg border border-purple-100 bg-white p-3">
        <h4 className="mb-2 text-sm font-semibold text-purple-800">
          {title}
        </h4>

        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="space-y-4 rounded-xl border border-purple-200 bg-purple-50 p-4">
      <div>
        <h3 className="font-semibold text-purple-800">
          Weather Activity & Plan Checker
        </h3>

        <p className="mt-1 text-sm text-gray-600">
          Analyze how weather conditions may affect your
          outdoor activity.
        </p>
      </div>

      {/* Activity selection */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Select Activity
        </label>

        <div className="flex flex-wrap gap-2">
          {ACTIVITIES.map((item) => (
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

      {/* Duration and intensity */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium text-gray-700">
          Duration

          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-purple-200 bg-white p-2"
          >
            {DURATIONS.map((item) => (
              <option key={item} value={item}>
                {item} minutes
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-medium text-gray-700">
          Intensity

          <select
            value={intensity}
            onChange={(e) => setIntensity(e.target.value)}
            className="mt-1 w-full rounded-lg border border-purple-200 bg-white p-2"
          >
            {INTENSITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Analysis button */}
      <button
        type="button"
        onClick={handleAnalyze}
        disabled={loading || !weather}
        className="w-full rounded-lg bg-purple-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? "Analyzing weather conditions..."
          : "Check Activity Suitability"}
      </button>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* AI-generated analysis */}
      {advice && (
        <div className="space-y-3" aria-live="polite">
          <div className="rounded-lg border border-purple-100 bg-white p-4">
            <p className="text-sm font-medium text-gray-500">
              Activity Suitability
            </p>

            <div className="mt-2 flex items-center gap-3">
              <span
                className={`text-3xl font-bold ${getScoreColor(
                  advice.suitabilityScore
                )}`}
              >
                {advice.suitabilityScore}/10
              </span>

              <h4 className="font-semibold text-gray-800">
                {advice.headline}
              </h4>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
              <div
                className={`h-full rounded-full ${getProgressColor(
                  advice.suitabilityScore
                )}`}
                style={{
                  width: `${advice.suitabilityScore * 10}%`,
                }}
              />
            </div>

            <p className="mt-3 text-sm text-gray-600">
              {advice.assessment}
            </p>
          </div>

          <div className="rounded-lg border border-purple-100 bg-white p-3">
            <h4 className="mb-1 text-sm font-semibold text-purple-800">
              Performance Impact
            </h4>

            <p className="text-sm text-gray-600">
              {advice.performanceImpact}
            </p>
          </div>

          {renderList("Potential Risks", advice.risks)}

          {renderList("Recommended Precautions", advice.precautions)}

          {renderList("Activity Adjustments", advice.adjustments)}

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

          <p className="text-xs italic text-gray-500">
            AI-generated guidance is advisory and does not
            guarantee safety. Check official weather alerts
            before starting outdoor activities.
          </p>
        </div>
      )}
    </div>
  );
}