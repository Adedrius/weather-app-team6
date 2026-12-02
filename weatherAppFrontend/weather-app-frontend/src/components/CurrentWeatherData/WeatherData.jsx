import React, { useState, useEffect } from "react";
import { IoMdSearch } from "react-icons/io";
import { toast } from "react-hot-toast";
import LoadingIndicator from "../LoadingIndicator";
import DisplayWeatherData from "./DisplayWeatherData";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import useTokenExpiration from "../../util/useTokenExpiration";
import { getWeatherDataApi } from "../../util/ApiUtil";

/** Shows live weather search and current weather card until JWT expires. */
const WeatherData = ({ currentUser }) => {
  const hookTokenExpired = useTokenExpiration(currentUser?.token);

  const [data, setData] = useState(null);
  const [location, setLocation] = useState("toronto");
  const [inputValue, setInputValue] = useState("");
  const [animate, setAnimate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [tokenExpired, setTokenExpired] = useState(false);
  const [save, setSave] = useState(false);

  const handleInput = (e) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmed = inputValue.trim();
    if (trimmed !== "") {
      setLocation(trimmed);
      setSave(true);
      setInputValue("");
    } else {
      toast("Please enter a city name");
      setAnimate(true);
      setTimeout(() => {
        setAnimate(false);
      }, 500);
    }
  };

  useEffect(() => {
    if (!currentUser?.token || !location) return;

    setLoading(true);
    getWeatherDataApi(currentUser.token, encodeURIComponent(location), save)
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

        const status =
          err?.response?.status ?? err?.response?.data?.httpStatusCode;
        if (status === 401) {
          setTokenExpired(true);
        }
      });
  }, [location, currentUser?.token]);

  useEffect(() => {
    if (!errorMsg) return;

    const timer = setTimeout(() => {
      setErrorMsg("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [errorMsg]);

  if (hookTokenExpired || tokenExpired) {
    return <TokenExpirationPage />;
  }

  if (!data) {
    return (
      <div className="w-full h-screen bg-gradientBg bg-no-repeat bg-cover bg-center flex flex-col justify-center items-center">
        <div>
          <LoadingIndicator />
        </div>
      </div>
    );
  }

  const displayedError =
    typeof errorMsg === "string"
      ? errorMsg
      : errorMsg?.response?.data?.message || errorMsg?.message;

  return (
    <div className="w-full min-h-screen bg-gradientBg bg-no-repeat bg-cover bg-center flex flex-col items-center justify-center px-4 lg:px-0">
      {displayedError && (
        <div className="w-full max-w-[90vw] lg:max-w-[450px] bg-purple-800 text-white absolute top-2 lg:top-20 p-3 capitalize rounded-md z-20">
          {displayedError}
        </div>
      )}

      {/* Search Form */}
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
            className="bg-purple-700 hover:bg-purple-600 focus:bg-purple-600 w-20 h-12 rounded-full flex justify-center items-center transition"
          >
            <IoMdSearch className="text-2xl text-white" />
          </button>
        </div>
      </form>

      {/* Weather Card */}
      <div className="w-full max-w-[700px] bg-black/20 min-h-[584px] text-purple-900 backdrop-blur-[80px] rounded-[32px] py-12 px-3">
        {loading ? (
          <div className="w-full h-full flex justify-center items-center">
            <LoadingIndicator />
          </div>
        ) : (
          <div>
            <DisplayWeatherData
              apiResponse={data}
              token={currentUser?.token}
              currentUser={currentUser}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherData;