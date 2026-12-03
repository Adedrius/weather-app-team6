import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import NoHistoryWeatherData from "./NoHistoryWeatherData";
import LoadingIndicator from "../LoadingIndicator";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import DisplayWeatherData from "../CurrentWeatherData/DisplayWeatherData";
import useTokenExpiration from "../../util/useTokenExpiration";
import { getHistoryWeatherDataApi } from "../../util/ApiUtil";
import { requestWeatherHistorySummary } from "../../util/weatherHistorySummary";

const HistoryWeatherData = ({ currentUser }) => {
  const hookTokenExpired = useTokenExpiration(currentUser?.token);

  const [results, setResults] = useState([]);
  const [tokenExpired, setTokenExpired] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  const handleSummarizeHistory = async () => {
    setIsSummarizing(true);
    setSummary("");

    try {
      // Summarize the same saved readings shown in the grid.
      setSummary(await requestWeatherHistorySummary(results));
    } catch {
      toast.error("Could not summarize weather history. Please try again.");
    } finally {
      setIsSummarizing(false);
    }
  };

  // Fetch the user's saved weather history
  useEffect(() => {
    if (hookTokenExpired || !currentUser?.token) {
      setLoading(false);
      return;
    }

    const getMyResults = async () => {
      setLoading(true);

      try {
        const apiResponse = await getHistoryWeatherDataApi(
          currentUser.token
        );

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
            error.response?.data?.message ||
              "Unable to load weather history."
          );
        }

        setData(false);
      } finally {
        setLoading(false);
      }
    };

    getMyResults();
  }, [currentUser?.token, hookTokenExpired]);

  // Display expired session page
  if (hookTokenExpired || tokenExpired) {
    return <TokenExpirationPage />;
  }

  // Display loading indicator
  if (loading) {
    return <LoadingIndicator />;
  }

  // Display empty history message
  if (!data || results.length === 0) {
    return <NoHistoryWeatherData />;
  }

  // Display saved weather records in a responsive layout
  return (
    <div className="w-full min-h-screen bg-gradientBg bg-no-repeat bg-cover bg-center p-4 lg:p-8">

      <section className="mb-6">
        <button
            type="button"
            onClick={handleSummarizeHistory}
            disabled={isSummarizing}
            className="rounded-lg bg-purple-800 px-4 py-2 font-semibold text-white hover:bg-purple-900 disabled:opacity-60"
        >
          {isSummarizing ? "Summarizing…" : "Summarize History"}
        </button>

        <div aria-live="polite">
          {summary && (
              <div className="mt-4 rounded-2xl bg-white/90 p-4 text-purple-900">
                <h2 className="mb-2 font-semibold">Weather History Summary</h2>
                <p className="whitespace-pre-wrap">{summary}</p>
              </div>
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
              token={currentUser?.token}
              currentUser={currentUser}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryWeatherData;