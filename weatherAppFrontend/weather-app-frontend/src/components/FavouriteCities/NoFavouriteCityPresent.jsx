import React from "react";

const NoFavouriteCityPresent = () => {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6 w-full">
      <div className="max-w-md w-full p-8 text-center bg-white border border-gray-200 rounded-2xl shadow-sm">
        <div className="flex justify-center mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="72"
            height="72"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#3EABED"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>

        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          No Favourite Cities Yet
        </h3>
        <p className="text-sm text-gray-600">
          You haven&apos;t added any favourite cities yet. Search for a city in
          Live Weather Data and click the star icon to save it here.
        </p>
      </div>
    </div>
  );
};

export default NoFavouriteCityPresent;