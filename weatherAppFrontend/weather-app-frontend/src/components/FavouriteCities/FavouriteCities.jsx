import React, { useEffect, useState, useCallback } from "react";
import {
  getFavouriteCitiesApi,
  extractFavouriteList,
  getFavouriteId,
} from "../../util/ApiUtil";
import useTokenExpiration from "../../util/useTokenExpiration";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import NoFavouriteCityPresent from "./NoFavouriteCityPresent";
import DisplayFavouriteCity from "./DisplayFavouriteCity";
import LoadingIndicator from "../LoadingIndicator";

const FavouriteCities = ({ currentUser }) => {
  const token = currentUser?.token;
  const tokenExpired = useTokenExpiration(token);

  const [apiTokenExpired, setApiTokenExpired] = useState(false);
  const [favouriteCities, setFavouriteCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Fetch all favourite cities belonging to the user
  const fetchFavouriteCities = useCallback(async (authToken) => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await getFavouriteCitiesApi(authToken);
      setFavouriteCities(extractFavouriteList(data));
    } catch (error) {
      console.error("Failed to load favourite cities:", error);

      setFavouriteCities([]);

      if (error.response?.status === 401) {
        setApiTokenExpired(true);
      }

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to load favourite cities right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch favourites when the component mounts
  useEffect(() => {
    if (!token || tokenExpired) {
      setFavouriteCities([]);
      setLoading(false);
      return;
    }

    fetchFavouriteCities(token);
  }, [token, tokenExpired, fetchFavouriteCities]);

  // Track the favourite currently being deleted
  const handleDeleteStart = (id) => {
    setErrorMessage("");
    setDeletingId(id);
  };

  // Remove the deleted favourite from the displayed list
  const handleDeleteSuccess = (deletedId) => {
    setFavouriteCities((prev) =>
      prev.filter(
        (item) => String(getFavouriteId(item)) !== String(deletedId)
      )
    );

    setDeletingId(null);
  };

  // Handle unsuccessful deletion requests
  const handleDeleteError = (_id, error) => {
    if (error.response?.status === 401) {
      setApiTokenExpired(true);
    }

    setErrorMessage(
      error.response?.data?.message ||
        error.message ||
        "Unable to remove favourite city."
    );

    setDeletingId(null);
  };

  // Display expired session page
  if (tokenExpired || apiTokenExpired) {
    return <TokenExpirationPage />;
  }

  // Display loading indicator
  if (loading) {
    return <LoadingIndicator />;
  }

  // Display API errors
  if (errorMessage && favouriteCities.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center text-red-600">
        {errorMessage}
      </div>
    );
  }

  // Display empty favourites page
  if (!favouriteCities || favouriteCities.length === 0) {
    return <NoFavouriteCityPresent />;
  }

  // Display favourite cities in a responsive grid
  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">
        Favourite Cities
      </h2>

      {errorMessage && (
        <p role="alert" className="mb-4 text-red-600">
          {errorMessage}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {favouriteCities.map((city, index) => {
          const itemId = getFavouriteId(city) ?? index;

          return (
            <DisplayFavouriteCity
              key={itemId}
              city={city}
              token={token}
              loadOnDelete={
                deletingId === null && getFavouriteId(city) != null
              }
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