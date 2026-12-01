import React from "react";
import { BsEye, BsWater, BsThermometer, BsWind } from "react-icons/bs";
import {
  WiCelsius,
  WiSunrise,
  WiSunset,
  WiWindDeg,
  WiBarometer,
  WiDegrees,
} from "react-icons/wi";
import { TbWorldLatitude, TbWorldLongitude } from "react-icons/tb";

const DisplayWeatherData = ({ apiResponse }) => {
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

  const cityName = apiResponse.city?.name ?? "";
  const countryCode = apiResponse.city?.country?.countryCode ?? "";
  const latitude = apiResponse.city?.latitude ?? "";
  const longitude = apiResponse.city?.longitude ?? "";

  return (
    <div className="w-full max-w-2xl mx-auto p-6 rounded-3xl shadow-xl bg-white/40 backdrop-blur-md text-indigo-950">
      {/* card top */}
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