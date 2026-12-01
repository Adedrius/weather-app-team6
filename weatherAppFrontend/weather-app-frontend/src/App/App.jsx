<<<<<<< HEAD
import React, { useContext, useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoadingIndicator from "../components/LoadingIndicator";
import WeatherData from "../components/CurrentWeatherData/WeatherData";
import HistoryWeatherData from "../components/HistoryWeatherData/HistoryWeatherData";
import WelcomePage from "../components/WelcomePage/WelcomePage";
import { AppContext } from "../Context/applicationContext";
import Header from "../components/Header";
import Login from "../user/Login";
import Signup from "../user/Signup";
import ResetPassword from "../user/ResetPassword";
import ResetEmailLink from "../user/ResetEmailLink";
import VerifyEmail from "../user/VerifyEmail";

export default function App() {
  const appContext = useContext(AppContext);
  const userData = appContext.getSession(); // getting the data from cookies

  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  // Sync auth state whenever userData from cookies changes
  useEffect(() => {
    if (userData) {
      setCurrentUser(userData);
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, [userData]);

  if (isAuthenticated === null) {
    return <LoadingIndicator />;
  }

  if (isAuthenticated === false) {
    return (
      <Routes>
        <Route path="*" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/reset/:verificationToken" element={<ResetPassword />} />
        <Route path="/resetEmailLink" element={<ResetEmailLink />} />
        <Route path="/verify/:verificationCode" element={<VerifyEmail />} />
      </Routes>
    );
  } else {
    return (
      <Routes>
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route
          path="/"
          element={
            <Header>
              <WelcomePage currentUser={currentUser} />
            </Header>
          }
        />
        <Route
          path="/historyWeatherData"
          element={
            <Header>
              <HistoryWeatherData currentUser={currentUser} />
            </Header>
          }
        />
        <Route
          path="/currentWeatherData"
          element={
            <Header>
              <WeatherData currentUser={currentUser} />
            </Header>
          }
        />
      </Routes>
    );
  }
}
=======
import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Login from "../user/Login";
import Signup from "../user/Signup";
import ResetEmailLink from "../user/ResetEmailLink";
import ResetPassword from "../user/ResetPassword";
import VerifyEmail from "../user/VerifyEmail";

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify/:verificationCode" element={<VerifyEmail />} />
      <Route path="/resetEmailLink" element={<ResetEmailLink />} />
      <Route path="/reset/:verificationToken" element={<ResetPassword />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

export default App;
>>>>>>> origin/main
