import React, { useEffect, useState } from "react";
import NoHistoryWeatherData from "./NoHistoryWeatherData";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import useTokenExpiration from "../../util/useTokenExpiration";
import { getHistoryWeatherDataApi } from "../../util/ApiUtil";
// Adjust the import path below to match where DisplayWeatherData lives in your project
import DisplayWeatherData from "../CurrentWeatherData/DisplayWeatherData";

/** Shows history content until the current user's JWT expires. */
const HistoryWeatherData = ({ currentUser }) => {
  const tokenExpired = useTokenExpiration(currentUser?.token);

  // Store fetched history records, loading status, and any fetch error message
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Do not fetch if the token is already expired or missing
    if (tokenExpired || !currentUser?.token) {
      return;
    }

    const fetchHistory = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const response = await getHistoryWeatherDataApi(currentUser.token);
        const records = Array.isArray(response?.data) ? response.data : [];
        setHistoryData(records);
      } catch (err) {
        console.error("Failed to fetch weather history:", err);
        setHistoryData([]);
        setErrorMessage(
          err?.response?.data?.message || "Unable to load weather history right now."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [currentUser?.token, tokenExpired]);

  // Show the expiration notice before rendering any history content.
  if (tokenExpired) {
    return <TokenExpirationPage />;
  }

  if (loading) {
    return <div>Loading weather history...</div>;
  }

  if (errorMessage) {
    return <div>{errorMessage}</div>;
  }

  if (!historyData || historyData.length === 0) {
    return (
      <div>
        <NoHistoryWeatherData />
      </div>
    );
  }

  return (
    <div>
      {historyData.map((item, index) => (
        <DisplayWeatherData key={item.id ?? index} weatherData={item} />
      ))}
    </div>
  );
};

export default HistoryWeatherData;