import React from "react";
import NoHistoryWeatherData from "./NoHistoryWeatherData";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import useTokenExpiration from "../../util/useTokenExpiration";

/** Shows history content until the current user's JWT expires. */
const HistoryWeatherData = ({ currentUser }) => {
  const tokenExpired = useTokenExpiration(currentUser?.token);

  // Show the expiration notice before rendering any history content.
  if (tokenExpired) {
    return <TokenExpirationPage />;
  }

  return (
    <div>
      <NoHistoryWeatherData />
    </div>
  );
};

export default HistoryWeatherData;