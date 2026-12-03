import React, { useEffect, useState } from "react";
import { BsEye, BsWater, BsThermometer, BsWind } from "react-icons/bs";
import { FaStar, FaRegStar } from "react-icons/fa";
import {
  WiCelsius,
  WiSunrise,
  WiSunset,
  WiWindDeg,
  WiBarometer,
  WiDegrees,
} from "react-icons/wi";
import { TbWorldLatitude, TbWorldLongitude } from "react-icons/tb";
import {
  getFavouriteCitiesApi,
  createFavouriteCityApi,
  extractFavouriteList,
} from "../../util/ApiUtil";
import WeatherAiAssistant from "../WeatherAiAssistant";

const DisplayWeatherData = ({
  apiResponse,
  weatherData,
  token,
  currentUser,
  source = "live",
}) => {
  const weather = apiResponse ?? weatherData;
  const authToken = token || currentUser?.token;

  const [favouriteCities, setFavouriteCities] = useState([]);
  const [isFavourite, setIsFavourite] = useState(false);
  const [savingFavourite, setSavingFavourite] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Extract city information from the weather response
  const cityObj = weather?.city;
  const cityId = cityObj?.cityId ?? cityObj?.id ?? weather?.cityId;
  const cityName = cityObj?.name ?? "";
  const countryCode = cityObj?.country?.countryCode ?? "";
  const latitude = cityObj?.latitude ?? "";
  const longitude = cityObj?.longitude ?? "";

  // Display a temporary toast notification
  const showToast = (msg) => {
    setToastMessage(msg);

    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 3000);
  };

  // Check whether the current city is already a favourite
  const checkIfCityIsFavourite = (
    list,
    currentCityId,
    currentCityName
  ) => {
    if (!Array.isArray(list) || list.length === 0) return false;

    return list.some((fav) => {
      const favCityId =
        fav?.city?.cityId ?? fav?.city?.id ?? fav?.cityId;

      if (currentCityId != null && favCityId != null) {
        return String(favCityId) === String(currentCityId);
      }

      const favName = (
        fav?.city?.name ??
        fav?.cityName ??
        fav?.name ??
        ""
      )
        .trim()
        .toLowerCase();

      return (
        Boolean(currentCityName) &&
        favName === currentCityName.trim().toLowerCase() &&
        (fav?.city?.country?.countryCode ??
          fav?.countryCode ??
          "") === countryCode
      );
    });
  };

  // Fetch the user's favourite cities when the component mounts
  useEffect(() => {
    if (!authToken) {
      setFavouriteCities([]);
      return;
    }

    let isMounted = true;

    const loadFavourites = async () => {
      try {
        const data = await getFavouriteCitiesApi(authToken);

        if (isMounted) {
          setFavouriteCities(extractFavouriteList(data));
        }
      } catch (error) {
        if (isMounted) {
          showToast(
            error.response?.data?.message ||
              error.message ||
              "Unable to load favourites."
          );
        }
      }
    };

    loadFavourites();

    return () => {
      isMounted = false;
    };
  }, [authToken]);

  // Update favourite status whenever the displayed city changes
  useEffect(() => {
    setIsFavourite(
      checkIfCityIsFavourite(favouriteCities, cityId, cityName)
    );
  }, [favouriteCities, cityId, cityName, countryCode]);

  // Add the current city to the user's favourites
  const handleToggleFavourite = async () => {
    if (!authToken) {
      showToast("Please sign in to manage favourite cities.");
      return;
    }

    if (isFavourite) {
      showToast(
        `${cityName || "This city"} is already in your favourites.`
      );
      return;
    }

    if (savingFavourite) return;

    if (cityId == null) {
      showToast(
        "City ID unavailable; verify backend payload when connected."
      );
      return;
    }

    setSavingFavourite(true);

    try {
      await createFavouriteCityApi(authToken, cityId);

      // Update the favourites list after a successful request
      setFavouriteCities((prev) => [
        ...prev,
        {
          city: {
            cityId,
            name: cityName,
            country: { countryCode },
          },
        },
      ]);

      setIsFavourite(true);

      showToast(
        `${cityName || "City"} added to Favourite Cities!`
      );
    } catch (error) {
      // Display backend errors, including maximum favourite limits
      showToast(
        error.response?.data?.message ||
          error.message ||
          "Unable to add favourite city."
      );
    } finally {
      setSavingFavourite(false);
    }
  };

  // Handle missing weather data
  if (!weather) {
    return (
      <div className="p-6 text-center text-gray-600">
        No weather data available to display.
      </div>
    );
  }

  // Generate the weather icon URL
  const iconCode = weather.icon;

  const iconUrl = iconCode
    ? `https://openweathermap.org/img/w/${iconCode}.png`
    : "";

  return (
    <div className="w-full max-w-2xl mx-auto p-6 rounded-3xl shadow-md bg-white border border-slate-200 text-slate-900 relative">

      {/* Toast notification */}
      {toastMessage && (
        <div
          role="status"
          className="mb-4 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm text-center shadow-sm"
        >
          {toastMessage}
        </div>
      )}

      {/* Card top */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-x-5">
          <div className="w-20 h-20 flex items-center justify-center shrink-0">
            {iconUrl && (
              <img
                src={iconUrl}
                alt={
                  weather.description ||
                  "Current weather condition"
                }
                className="w-20 h-20 object-contain"
              />
            )}
          </div>

          <div>
            <div className="text-2xl font-semibold text-slate-900">
              {cityName}
              {cityName && countryCode
                ? `, ${countryCode}`
                : countryCode}
            </div>

            <div className="text-sm text-slate-600">
              Last Updated: {weather.updatedOn}
            </div>
          </div>
        </div>

        {/* Favourite star button */}
        <button
          type="button"
          onClick={handleToggleFavourite}
          disabled={savingFavourite}
          aria-label={
            isFavourite
              ? `${cityName || "City"} is in favourites`
              : `Add ${cityName || "city"} to favourites`
          }
          title={
            isFavourite
              ? "Already in Favourites"
              : "Add to Favourites"
          }
          className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors shadow-sm cursor-pointer disabled:opacity-60"
        >
          {isFavourite ? (
            <FaStar className="text-amber-400 text-xl" />
          ) : (
            <FaRegStar className="text-slate-700 text-xl" />
          )}
        </button>
      </div>

      {/* Card body */}
      <div className="my-20">
        <div className="flex justify-center items-center">
          <div className="text-[144px] leading-none font-light text-slate-900">
            {Number.isFinite(Number(weather.temp))
              ? parseInt(weather.temp, 10)
              : "--"}
          </div>

          <div className="text-6xl text-slate-700">
            <WiCelsius />
          </div>
        </div>

        <div className="capitalize text-center text-slate-700">
          {weather.description}
          <br />
          Cloudiness {weather.cloudsAll} %
        </div>
      </div>

      {/* Card bottom */}
      <div className="max-w-[378px] mx-auto flex flex-col gap-y-6 text-slate-800">

        {/* Latitude and longitude */}
        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <TbWorldLatitude />
            </div>

            <div>
              Latitude <span className="ml-2">{latitude}</span>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <TbWorldLongitude />
            </div>

            <div className="flex">
              Longitude <span className="ml-2">{longitude}</span>
            </div>
          </div>
        </div>

        {/* Visibility and feels-like temperature */}
        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsEye />
            </div>

            <div>
              Visibility{" "}
              <span className="ml-2">
                {Number.isFinite(Number(weather.visibility))
                  ? `${weather.visibility / 1000} km`
                  : "--"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsThermometer />
            </div>

            <div className="flex items-center">
              Feels like

              <div className="flex items-center ml-2 text-3xl">
                {Number.isFinite(Number(weather.feelsLike))
                  ? parseInt(weather.feelsLike, 10)
                  : "--"}

                <WiCelsius />
              </div>
            </div>
          </div>
        </div>

        {/* Humidity and wind speed */}
        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsWater />
            </div>

            <div>
              Humidity{" "}
              <span className="ml-2">
                {weather.humidity} %
              </span>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsWind />
            </div>

            <div>
              Wind Speed{" "}
              <span className="ml-2">
                {weather.windSpeed} m/s
              </span>
            </div>
          </div>
        </div>

        {/* Minimum and maximum temperatures */}
        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsThermometer />
            </div>

            <div className="flex items-center">
              Min Temp

              <div className="flex items-center ml-2 text-3xl">
                {Number.isFinite(Number(weather.tempMin))
                  ? parseInt(weather.tempMin, 10)
                  : "--"}

                <WiCelsius />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsThermometer />
            </div>

            <div className="flex items-center">
              Max Temp

              <div className="flex items-center ml-2 text-3xl">
                {Number.isFinite(Number(weather.tempMax))
                  ? parseInt(weather.tempMax, 10)
                  : "--"}

                <WiCelsius />
              </div>
            </div>
          </div>
        </div>

        {/* Sunrise and sunset */}
        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <WiSunrise />
            </div>

            <div className="flex items-center">
              Sunrise

              <div className="flex ml-2 text-sm">
                {weather.sunrise
                  ? new Date(
                      weather.sunrise
                    ).toLocaleTimeString()
                  : "--"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <WiSunset />
            </div>

            <div className="flex items-center">
              Sunset

              <div className="flex ml-2 text-sm">
                {weather.sunset
                  ? new Date(
                      weather.sunset
                    ).toLocaleTimeString()
                  : "--"}
              </div>
            </div>
          </div>
        </div>

        {/* Wind direction and atmospheric pressure */}
        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <WiWindDeg />
            </div>

            <div className="flex items-center">
              Wind Direction

              <div className="flex items-center ml-2 text-sm">
                {weather.windDirection}

                <div className="text-3xl">
                  <WiDegrees />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <WiBarometer />
            </div>

            <div className="flex items-center">
              Pressure

              <div className="flex ml-2 text-sm">
                {weather.pressure} hPa
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Unified AI Weather Assistant */}
      <WeatherAiAssistant weather={weather} source={source} />
    </div>
  );
};

export default DisplayWeatherData;