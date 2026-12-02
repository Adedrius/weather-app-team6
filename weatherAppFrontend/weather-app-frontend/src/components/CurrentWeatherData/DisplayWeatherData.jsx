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
} from "../../util/ApiUtil";

const DisplayWeatherData = ({ apiResponse, token }) => {
  const [favouriteCities, setFavouriteCities] = useState([]);
  const [isFavourite, setIsFavourite] = useState(false);
  const [savingFavourite, setSavingFavourite] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const cityObj = apiResponse?.city;
  const cityId = cityObj?.id ?? cityObj?.cityId;
  const cityName = cityObj?.name ?? "";
  const countryCode = cityObj?.country?.countryCode ?? "";
  const latitude = cityObj?.latitude ?? "";
  const longitude = cityObj?.longitude ?? "";

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 3000);
  };

  // Helper to check if current city matches any item in favourites list
  const checkIfCityIsFavourite = (list, currentCityId, currentCityName) => {
    if (!Array.isArray(list) || list.length === 0) return false;

    return list.some((fav) => {
      const favCityId = fav?.city?.id ?? fav?.cityId;
      if (currentCityId != null && favCityId != null) {
        return String(favCityId) === String(currentCityId);
      }
      const favName = (fav?.city?.name ?? fav?.cityName ?? fav?.name ?? "")
        .trim()
        .toLowerCase();
      return (
        Boolean(currentCityName) &&
        favName === currentCityName.trim().toLowerCase()
      );
    });
  };

  // Fetch user's favourite cities when component mounts (or token changes)
  useEffect(() => {
    if (!token) return;

    let isMounted = true;
    const loadFavourites = async () => {
      const data = await getFavouriteCitiesApi(token);
      if (!isMounted) return;

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
      setFavouriteCities(list);
    };

    loadFavourites();
    return () => {
      isMounted = false;
    };
  }, [token]);

  // Re-evaluate favourite status whenever favourites or displayed city changes
  useEffect(() => {
    setIsFavourite(
      checkIfCityIsFavourite(favouriteCities, cityId, cityName)
    );
  }, [favouriteCities, cityId, cityName]);

  const handleToggleFavourite = async () => {
    if (!token) {
      showToast("Please sign in to manage favourite cities.");
      return;
    }

    if (isFavourite) {
      showToast(`${cityName || "This city"} is already in your favourites.`);
      return;
    }

    if (savingFavourite) return;

    // TODO: Confirm whether backend expects cityId or another identifier when creating a favourite
    if (cityId == null) {
      showToast("City ID unavailable; verify backend payload when connected.");
      return;
    }

    setSavingFavourite(true);
    const created = await createFavouriteCityApi(token, cityId);
    setSavingFavourite(false);

    if (created) {
      const newEntry = created?.data ?? created;
      setFavouriteCities((prev) => [...prev, newEntry]);
      setIsFavourite(true);
      showToast(`${cityName || "City"} added to Favourite Cities!`);
    } else {
      // TODO: Refine this message once backend max-favourites / error response format is verified
      showToast(
        "Unable to add city. You may have reached the maximum favourite cities limit."
      );
    }
  };

  if (!apiResponse) {
    return (
      <div className="p-6 text-center text-gray-600">
        No weather data available to display.
      </div>
    );
  }

  // Getting the icon code from the weather response and generating the image URL
  const iconCode = apiResponse.icon;
  const iconUrl = iconCode
    ? `https://openweathermap.org/img/w/${iconCode}.png`
    : "";

  return (
    <div className="w-full max-w-2xl mx-auto p-6 rounded-3xl shadow-xl bg-white/40 backdrop-blur-md text-indigo-950 relative">
      {toastMessage && (
        <div
          role="status"
          className="mb-4 px-4 py-2.5 rounded-xl bg-indigo-950 text-white text-sm text-center shadow"
        >
          {toastMessage}
        </div>
      )}

      {/* card top */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-x-5">
          <div className="w-20 h-20 flex items-center justify-center shrink-0">
            {iconUrl && (
              <img
                src={iconUrl}
                alt={apiResponse.description || "Current weather condition"}
                className="w-20 h-20 object-contain"
              />
            )}
          </div>
          <div>
            <div className="text-2xl font-semibold">
              {cityName}
              {cityName && countryCode ? `, ${countryCode}` : countryCode}
            </div>
            <div>Last Updated: {apiResponse.updatedOn}</div>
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
            isFavourite ? "Already in Favourites" : "Add to Favourites"
          }
          className="p-2.5 rounded-full bg-white/70 hover:bg-white transition-colors shadow-sm cursor-pointer disabled:opacity-60"
        >
          {isFavourite ? (
            <FaStar className="text-amber-400 text-xl" />
          ) : (
            <FaRegStar className="text-indigo-950 text-xl" />
          )}
        </button>
      </div>

      {/* card body */}
      <div className="my-20">
        <div className="flex justify-center items-center">
          <div className="text-[144px] leading-none font-light">
            {Number.isFinite(Number(apiResponse.temp))
              ? parseInt(apiResponse.temp, 10)
              : "--"}
          </div>
          <div className="text-6xl">
            <WiCelsius />
          </div>
        </div>
        <div className="capitalize text-center">
          {apiResponse.description}
          <br />
          Cloudiness {apiResponse.cloudsAll} %
        </div>
      </div>

      {/* card bottom */}
      <div className="max-w-[378px] mx-auto flex flex-col gap-y-6">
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

        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsEye />
            </div>
            <div>
              Visibility{" "}
              <span className="ml-2">
                {Number.isFinite(Number(apiResponse.visibility))
                  ? `${apiResponse.visibility / 1000} km`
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
                {Number.isFinite(Number(apiResponse.feelsLike))
                  ? parseInt(apiResponse.feelsLike, 10)
                  : "--"}
                <WiCelsius />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsWater />
            </div>
            <div>
              Humidity <span className="ml-2">{apiResponse.humidity} %</span>
            </div>
          </div>
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsWind />
            </div>
            <div>
              Wind Speed <span className="ml-2">{apiResponse.windSpeed} m/s</span>
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <BsThermometer />
            </div>
            <div className="flex items-center">
              Min Temp
              <div className="flex items-center ml-2 text-3xl">
                {Number.isFinite(Number(apiResponse.tempMin))
                  ? parseInt(apiResponse.tempMin, 10)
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
                {Number.isFinite(Number(apiResponse.tempMax))
                  ? parseInt(apiResponse.tempMax, 10)
                  : "--"}
                <WiCelsius />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <WiSunrise />
            </div>
            <div className="flex items-center">
              Sunrise
              <div className="flex ml-2 text-sm">
                {apiResponse.sunrise
                  ? new Date(apiResponse.sunrise).toLocaleTimeString()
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
                {apiResponse.sunset
                  ? new Date(apiResponse.sunset).toLocaleTimeString()
                  : "--"}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <div className="flex items-center gap-x-2">
            <div className="text-[20px]">
              <WiWindDeg />
            </div>
            <div className="flex items-center">
              Wind Direction
              <div className="flex items-center ml-2 text-sm">
                {apiResponse.windDirection}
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
                {apiResponse.pressure} hPa
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisplayWeatherData;