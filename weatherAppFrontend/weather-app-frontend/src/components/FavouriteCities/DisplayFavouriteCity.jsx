import React from "react";
import {
  deleteFavouriteCityApi,
  getFavouriteId,
} from "../../util/ApiUtil";

const DisplayFavouriteCity = ({
  city,
  token,
  loadOnDelete = false,
  onDeleteStart,
  onDeleteSuccess,
  onDeleteError,
}) => {
  // Extract the favourite record and associated city
  const favouriteId = getFavouriteId(city);
  const details = city?.city ?? city;

  const cityName = details?.name ?? city?.cityName ?? "Unknown City";

  const country =
    details?.country?.countryCode ??
    details?.countryCode ??
    (typeof details?.country === "string" ? details.country : "");

  const latitude = details?.latitude ?? details?.lat ?? "N/A";

  const longitude =
    details?.longitude ?? details?.lon ?? details?.lng ?? "N/A";

  const lastUpdated =
    city?.createdOn ??
    city?.lastUpdated ??
    city?.updatedAt ??
    city?.createdAt ??
    "Recently";

  // Delete the favourite and notify the parent component
  const handleDelete = async () => {
    if (favouriteId == null || !token || !loadOnDelete) return;

    onDeleteStart?.(favouriteId);

    try {
      await deleteFavouriteCityApi(token, favouriteId);
      onDeleteSuccess?.(favouriteId);
    } catch (error) {
      onDeleteError?.(favouriteId, error);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {cityName}
            </h3>

            {country && (
              <p className="text-sm text-gray-500">{country}</p>
            )}
          </div>
        </div>

        {/* Latitude and longitude information */}
        <div className="mt-4 space-y-2 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-sky-600 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>

            <span>
              <strong className="font-medium text-gray-900">
                Lat:
              </strong>{" "}
              {latitude}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-sky-600 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>

            <span>
              <strong className="font-medium text-gray-900">
                Lon:
              </strong>{" "}
              {longitude}
            </span>
          </div>
        </div>
      </div>

      {/* Last updated information and delete button */}
      <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
        <span className="text-xs text-gray-500">
          Last updated: {lastUpdated}
        </span>

        {loadOnDelete && (
          <button
            type="button"
            onClick={handleDelete}
            className="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
};

export default DisplayFavouriteCity;