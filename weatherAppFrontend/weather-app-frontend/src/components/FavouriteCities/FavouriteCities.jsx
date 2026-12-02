import React, { useEffect, useState, useCallback } from "react";
import { getFavouriteCitiesApi } from "../../util/ApiUtil";
import useTokenExpiration from "../../util/useTokenExpiration";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import NoFavouriteCityPresent from "./NoFavouriteCityPresent";
import DisplayFavouriteCity from "./DisplayFavouriteCity";

const extractFavouriteList = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.content)) return payload.content;
  if (Array.isArray(payload.favourites)) return payload.favourites;
  if (Array.isArray(payload.favouriteCities)) return payload.favouriteCities;
  return [];
};

const FavouriteCities = ({ currentUser }) => {
  const token = currentUser?.token;
  const tokenExpired = useTokenExpiration(token);

  const [favouriteCities, setFavouriteCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchFavouriteCities = useCallback(async (authToken) => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await getFavouriteCitiesApi(authToken);
      setFavouriteCities(extractFavouriteList(data));
    } catch (error) {
      console.error("Failed to load favourite cities:", error);
      setFavouriteCities([]);
      setErrorMessage("Unable to load favourite cities right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token || tokenExpired) {
      setFavouriteCities([]);
      return;
    }

    fetchFavouriteCities(token);
  }, [token, tokenExpired, fetchFavouriteCities]);

  const handleDeleteStart = (id) => {
    setDeletingId(id);
  };

  const handleDeleteSuccess = (deletedId) => {
    setFavouriteCities((prev) =>
      prev.filter(
        (item) => (item?.id ?? item?.favouriteId ?? item?.cityId) !== deletedId
      )
    );
    setDeletingId(null);
  };

  const handleDeleteError = (_id, message) => {
    setErrorMessage(message || "Unable to remove favourite city.");
    setDeletingId(null);
  };

  if (tokenExpired) {
    return <TokenExpirationPage />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-gray-600">
        Loading favourite cities...
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center text-red-600">
        {errorMessage}
      </div>
    );
  }

  if (!favouriteCities || favouriteCities.length === 0) {
    return <NoFavouriteCityPresent />;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">
        Favourite Cities
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {favouriteCities.map((city, index) => {
          const itemId = city?.id ?? city?.favouriteId ?? city?.cityId ?? index;
          return (
            <DisplayFavouriteCity
              key={itemId}
              city={city}
              token={token}
              loadOnDelete={deletingId !== itemId}
              onDeleteStart={handleDeleteStart}
              onDeleteSuccess={handleDeleteSuccess}
              onDeleteError={handleDeleteError}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FavouriteCities;