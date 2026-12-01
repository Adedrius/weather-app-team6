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