import axios from "axios";
import { API_BASE_URL } from "../common/constants";

export const frameToken = (token) => {
  return `Bearer ${token}`;
};

export const frameResponse = (
  reqStatus = 0,
  reqPayLoad = "Invalid request. Please try again later."
) => {
  return {
    status: reqStatus,
    payLoad: reqPayLoad,
  };
};

export const signUpApi = async (
  firstName,
  lastName,
  username,
  phone,
  emailId,
  password
) => {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/user/signup`;
    const apiResponse = await axios.post(url, {
      firstName,
      lastName,
      username,
      phone,
      emailId,
      password,
    });

    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (error) {
    if (error.response) {
      response = frameResponse(0, error.response.data?.message);
    }
    console.error(error);
  } finally {
    return response;
  }
};

export const verifyEmailApi = async (token) => {
  let response = frameResponse();

  try {
    // Confirm the exact verification path with your backend/team
    const url = `${API_BASE_URL}/user/verify`;
    const headers = {
      Authorization: frameToken(token),
    };

    const apiResponse = await axios.get(url, { headers });

    if (apiResponse.status === 200) {
      response = frameResponse(1, apiResponse.data);
    }
  } catch (error) {
    if (error.response) {
      response = frameResponse(
        0,
        error.response.data?.message || "Invalid request. Please try again later."
      );
    }
    console.error(error);
  } finally {
    return response;
  }
};

// Login API from the backend
export const loginApi = async (username, password) => {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/user/login`;
    const apiResponse = await axios.post(url, { username, password });

    if (apiResponse.status === 200) {
      const payLoad = {
        token: apiResponse.headers.authorization,
        username: apiResponse.data.username,
      };
      response = frameResponse(1, payLoad);
    }
  } catch (err) {
    if (err.response) {
      response = frameResponse(
        0,
        err.response.data?.message || "Invalid request. Please try again later."
      );
    }
    console.error(err);
  } finally {
    return response;
  }
};

// Reset Password API from the backend
export const resetPasswordApi = async (token, password) => {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/user/reset`;
    const headers = {
      Authorization: frameToken(token),
    };

    const apiResponse = await axios.post(url, null, {
      headers,
      params: { password },
    });

    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (err) {
    if (err.response) {
      response = frameResponse(
        0,
        err.response.data?.message || "Invalid request. Please try again later."
      );
    }
    console.error(err);
  } finally {
    return response;
  }
};

/** Requests a password-reset email for the supplied email address. */
export const resetEmailLinkApi = async (emailId) => {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/user/reset/${encodeURIComponent(emailId)}`;
    const apiResponse = await axios.get(url);

    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (err) {
    response = frameResponse(
      0,
      err?.response?.data?.message || err.message
    );
    console.error(err);
  } finally {
    return response;
  }
};

// Fetches current weather data for a location and optionally saves it to history
export const getWeatherDataApi = async (token, location, save) => {
  const url = `${API_BASE_URL}/weathers/${location}/${save}`;

  const config = {
    headers: {
      Authorization: frameToken(token),
    },
  };

  const apiResponse = await axios.get(url, config);
  return apiResponse;
};

// Fetches saved weather history for the authenticated user
export const getHistoryWeatherDataApi = async (token) => {
  const url = `${API_BASE_URL}/weathers`;

  const config = {
    headers: {
      Authorization: frameToken(token),
    },
  };

  const apiResponse = await axios.get(url, config);
  return apiResponse;
};