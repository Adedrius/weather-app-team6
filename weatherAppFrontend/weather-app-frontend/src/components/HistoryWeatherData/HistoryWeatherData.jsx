import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { getHistoryWeatherDataApi } from "../../util/ApiUtil";
import DisplayWeatherData from "../CurrentWeatherData/DisplayWeatherData";
import NoHistoryWeatherData from "./NoHistoryWeatherData";
import LoadingIndicator from "../LoadingIndicator";

const HistoryWeatherData = ({ currentUser }) => {
  // results: stores the history weather data records returned by the API
  const [results, setResults] = useState([]);
  // tokenExpired: tracks whether the user's authentication token has expired
  const [tokenExpired, setTokenExpired] = useState(false);
  // data: null while initial state is unresolved, true when records exist, false when empty
  const [data, setData] = useState(null);
  // loading: controls whether the loading indicator is displayed
  const [loading, setLoading] = useState(true);

  const getMyResults = async () => {
    setLoading(true);

    if (!currentUser?.token) {
      setData(false);
      setLoading(false);
      return;
    }

    const apiResponse = await getHistoryWeatherDataApi(currentUser.token);

    if (apiResponse.status === 1 && Array.isArray(apiResponse.payLoad) && apiResponse.payLoad.length > 0) {
      setResults(apiResponse.payLoad);
      setData(true);
      setLoading(false);
    } else if (apiResponse.status === 1 && Array.isArray(apiResponse.payLoad) && apiResponse.payLoad.length === 0) {
      setResults([]);
      setData(false);
      setLoading(false);
    } else if (apiResponse.status === 0 && apiResponse.payLoad === "Token has Expired") {
      setTokenExpired(true);
      setLoading(false);
    } else {
      setLoading(false);
      toast(
        typeof apiResponse.payLoad === "string"
          ? apiResponse.payLoad
          : "Unable to load weather history."
      );
    }
  };

  useEffect(() => {
    getMyResults();
  }, []);

  // Show loading indicator while fetching history data
  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center">
        <LoadingIndicator />
      </div>
    );
  }

  // Render empty-state component when there is no saved history
  if (data === false || results.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <NoHistoryWeatherData />
      </div>
    );
  }

  // Render a DisplayWeatherData card for each saved history entry
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4">
      {results.map((item, index) => (
        <div
          key={item.id ?? index}
          className="bg-black/20 text-purple-900 backdrop-blur-[80px] py-12 px-6 rounded-lg overflow-hidden"
        >
          <DisplayWeatherData apiResponse={item} />
        </div>
      ))}
    </div>
  );
};

export default HistoryWeatherData;