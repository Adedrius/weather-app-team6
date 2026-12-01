import React from "react";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import useTokenExpiration from "../../util/useTokenExpiration";

/** Shows live weather content until the current user's JWT expires. */
const WeatherData = ({ currentUser }) => {
  const tokenExpired = useTokenExpiration(currentUser?.token);

  // Check authentication expiry before rendering live weather content.
  if (tokenExpired) {
    return <TokenExpirationPage />;
  }

  return <div>Live Weather Data</div>;
};

export default WeatherData;