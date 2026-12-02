import React, { useEffect, useState } from "react";
import NoHistoryWeatherData from "./NoHistoryWeatherData";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import useTokenExpiration from "../../util/useTokenExpiration";
import { getHistoryWeatherDataApi } from "../../util/ApiUtil";
// Adjust the import path below to match where DisplayWeatherData lives in your project
import DisplayWeatherData from "../CurrentWeatherData/DisplayWeatherData";

const extractHistoryRecords = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.content)) return payload.content;
  if (Array.isArray(payload.history)) return payload.history;
  if (Array.isArray(payload.weathers)) return payload.weathers;
  if (typeof payload === "object") return [payload];
  return [];
};

/** Shows history content until the current user's JWT expires. */
const HistoryWeatherData = ({ currentUser }) => {
  const tokenExpired = useTokenExpiration(currentUser?.token);

  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (tokenExpired || !currentUser?.token) {
      return;
    }

    const fetchHistory = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const response = await getHistoryWeatherDataApi(currentUser.token);
        const records = extractHistoryRecords(response?.data);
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