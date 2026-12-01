import React, { useState, useEffect } from "react";
import { IoMdSearch } from "react-icons/io";
import LoadingIndicator from "../LoadingIndicator";
import DisplayWeatherData from "./DisplayWeatherData";
import { getWeatherDataApi } from "../../util/ApiUtil";
import { toast } from "react-hot-toast";

export default function WeatherData({ currentUser }) {
  // data: used to store weather data fetched from the API
  const [data, setData] = useState(null);
  // location: used to track the current location for which to fetch weather data
  const [location, setLocation] = useState("toronto");
  // inputValue: used to track the value of the user's search input
  const [inputValue, setInputValue] = useState("");
  // animate: used to trigger animation effects when data is updated
  const [animate, setAnimate] = useState(false);
  // loading: used to track whether or not a weather data fetch is currently in progress
  const [loading, setLoading] = useState(false);
  // errorMsg: used to store any error message returned from the API
  const [errorMsg, setErrorMsg] = useState("");
  // tokenExpired: used to track whether or not the user's authentication token has expired
  const [tokenExpired, setTokenExpired] = useState(false);
  // the default weather which comes up in Weather record don't save to database
  const [save, setSave] = useState(false);

  const handleInput = (e) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedLocation = inputValue.trim();

    if (trimmedLocation !== "") {
      setLocation(trimmedLocation);
      setSave(true); // save the weather record to the database when user searches for a city
      setInputValue("");
    } else {
      toast("Please enter a city name");
      setAnimate(true);
      setTimeout(() => {
        setAnimate(false);
      }, 500);
    }
  };

  // fetch the weather data whenever location changes
  useEffect(() => {
    setLoading(true);

    getWeatherDataApi(currentUser?.token, location, save)
      .then((res) => {
        setTimeout(() => {
          setData(res.data);
          setLoading(false);
        }, 100);
      })
      .catch((err) => {
        setLoading(false);
        setErrorMsg(err);
        console.error(err);

        if (err?.response?.data?.httpStatusCode === 401) {
          setTokenExpired(true);
        }
      });
  }, [location]);

  // clear error message after 3 seconds
  useEffect(() => {
    if (!errorMsg) return;

    const timer = setTimeout(() => {
      setErrorMsg("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [errorMsg]);

  return (
    <div className="w-full min-h-screen bg-gradientBg bg-no-repeat bg-cover bg-center flex flex-col items-center justify-center px-4 lg:px-0">
      {errorMsg && (
        <div className="w-full max-w-[90vw] lg:max-w-[450px] bg-purple-800 text-white absolute top-2 lg:top-8 p-3 capitalize rounded-md z-20">
          {errorMsg?.response?.data?.message ||
            errorMsg?.message ||
            "Unable to fetch weather data."}
        </div>
      )}

      {/* search form */}
      <form
        onSubmit={handleSubmit}
        className={`${
          animate ? "animate-shake" : "animate-none"
        } h-16 bg-black/30 w-full max-w-[700px] rounded-full backdrop-blur-[32px] mb-10`}
      >
        <div className="h-full relative flex items-center justify-between p-2">
          <input
            value={inputValue}
            onChange={handleInput}
            className="flex-1 bg-transparent outline-none placeholder:text-white text-white text-[15px] font-light pl-6 h-full"
            type="text"
            placeholder="Search by city"
          />
          <button
            type="submit"
            aria-label="Search weather by city"
            className="bg-purple-700 hover:bg-purple-600 focus:bg-purple-600 w-20 h-12 rounded-full flex justify-center items-center transition"
          >
            <IoMdSearch className="text-2xl text-white" />
          </button>
        </div>
      </form>

      {/* weather card / loading state */}
      <div className="w-full max-w-[700px] bg-black/20 min-h-[584px] text-purple-900 backdrop-blur-[80px] rounded-[32px] py-12 px-3 flex justify-center items-center">
        {loading || !data ? (
          <div className="w-full h-full flex justify-center items-center">
            <LoadingIndicator />
          </div>
        ) : (
          <div className="w-full">
            <DisplayWeatherData apiResponse={data} />
          </div>
        )}
      </div>
    </div>
  );
}