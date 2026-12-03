import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import NoHistoryWeatherData from "./NoHistoryWeatherData";
import LoadingIndicator from "../LoadingIndicator";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import DisplayWeatherData from "../CurrentWeatherData/DisplayWeatherData";
import useTokenExpiration from "../../util/useTokenExpiration";
import { getHistoryWeatherDataApi } from "../../util/ApiUtil";
import { requestWeatherHistorySummary } from "../../util/weatherHistorySummary";

// Include the country code to distinguish cities with the same name.
const getCityKey = (reading) => {
  const name = reading.city?.name;
  const countryCode = reading.city?.country?.countryCode;
  return [name, countryCode].filter(Boolean).join(", ");
};

const summaryDatePattern = /^\d{4}-\d{2}-\d{2}(?:\s+(?:to|[–—-])\s+\d{4}-\d{2}-\d{2})?$/;

const HistoryWeatherData = ({ currentUser }) => {
  const token = currentUser?.token;
  const hookTokenExpired = useTokenExpiration(token);

  const [results, setResults] = useState([]);
  const [tokenExpired, setTokenExpired] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const summaryRequest = useRef(null);

  // Show each city once, even if it has several saved readings.
  const cities = [
    ...new Set(results.filter((reading) => reading.city?.name).map(getCityKey)),
  ].sort();
  const activeCity = cities.includes(selectedCity) ? selectedCity : "";

  // Style a standalone date separately and keep the rest as plain text.
  const [firstLine = "", ...remainingLines] = summary.split(/\r?\n/);
  const summaryDate = summaryDatePattern.test(firstLine.trim())
      ? firstLine.trim()
      : "";
  const summaryBody = summaryDate ? remainingLines.join("\n").trim() : summary;
  const summaryParagraphs = summaryBody.split(/\n\s*\n/).filter(Boolean);

  useEffect(() => {
    setSummary("");
    setIsSummarizing(false);

    // Cancel pending requests when the page, session, city, or readings change.
    return () => {
      summaryRequest.current?.abort();
      summaryRequest.current = null;
    };
  }, [token, hookTokenExpired, tokenExpired, results, activeCity]);

  const handleSummarizeHistory = async () => {
    if (summaryRequest.current) return;

    const controller = new AbortController();
    summaryRequest.current = controller;
    setIsSummarizing(true);
    setSummary("");

    try {
      // Filter the summary input while keeping all saved cards visible.
      const readings = activeCity
          ? results.filter((reading) => getCityKey(reading) === activeCity)
          : results;

      const text = await requestWeatherHistorySummary(
          readings,
          controller.signal
      );

      if (!controller.signal.aborted) {
        setSummary(text);
      }
    } catch {
      if (!controller.signal.aborted) {
        toast.error("Could not summarize weather history. Please try again.");
      }
    } finally {
      // An older request must not reset the loading state of a newer one.
      if (summaryRequest.current === controller) {
        summaryRequest.current = null;
        setIsSummarizing(false);
      }
    }
  };

  // Reload saved weather history when the user's session changes.
  useEffect(() => {
    if (hookTokenExpired || !token) {
      setLoading(false);
      return;
    }

    const getMyResults = async () => {
      setLoading(true);

      try {
        const apiResponse = await getHistoryWeatherDataApi(token);
        const records = apiResponse.data;

        if (apiResponse.status === 200 && Array.isArray(records)) {
          setResults(records);
          setData(records.length > 0);
        } else {
          setResults([]);
          setData(false);
        }
      } catch (error) {
        console.error("Failed to fetch weather history:", error);

        if (error.response?.status === 401) {
          setTokenExpired(true);
        } else {
          toast.error(
              error.response?.data?.message || "Unable to load weather history."
          );
        }

        setData(false);
      } finally {
        setLoading(false);
      }
    };

    getMyResults();
  }, [token, hookTokenExpired]);

  if (hookTokenExpired || tokenExpired) {
    return <TokenExpirationPage />;
  }

  if (loading) {
    return <LoadingIndicator />;
  }

  if (!data || results.length === 0) {
    return <NoHistoryWeatherData />;
  }

  return (
      <div className="w-full min-h-screen bg-gradientBg bg-no-repeat bg-cover bg-center p-4 lg:p-8">
        <section className="mb-5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label htmlFor="summary-city" className="font-medium text-purple-900">
              City
            </label>

            <select
                id="summary-city"
                value={activeCity}
                onChange={(event) => setSelectedCity(event.target.value)}
                className="rounded-lg bg-white px-3 py-2 text-purple-900"
            >
              <option value="">All cities</option>
              {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
              ))}
            </select>

            <button
                type="button"
                onClick={handleSummarizeHistory}
                disabled={isSummarizing}
                className="rounded-lg bg-purple-800 px-3 py-2 font-semibold text-white hover:bg-purple-900 disabled:opacity-60"
            >
              {isSummarizing ? "Summarizing…" : "Summarize History"}
            </button>
          </div>

          {/* Announce new summaries without moving keyboard focus. */}
          <div aria-live="polite">
            {summary && (
                <article className="mt-3 max-w-3xl rounded-xl border border-purple-100 bg-white/95 px-4 py-3 shadow-sm">
                  <h2 className="text-sm font-semibold text-purple-900">
                    Weather History Summary
                  </h2>

                  {summaryDate && (
                      <p className="mt-1 text-xs font-medium text-slate-600">
                        {summaryDate}
                      </p>
                  )}

                  <div className="mt-2 space-y-2 text-sm leading-relaxed text-slate-800">
                    {summaryParagraphs.map((paragraph, index) => (
                        <p key={index} className="whitespace-pre-line">
                          {paragraph}
                        </p>
                    ))}
                  </div>
                </article>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {results.map((item, index) => (
              <div
                  key={item.weatherId ?? item.id ?? index}
                  className="w-full min-w-0 bg-black/20 backdrop-blur-[80px] rounded-[32px] py-8 px-4 text-purple-900"
              >
                <DisplayWeatherData
                    apiResponse={item}
                    token={token}
                    currentUser={currentUser}
                />
              </div>
          ))}
        </div>
      </div>
  );
};

export default HistoryWeatherData;