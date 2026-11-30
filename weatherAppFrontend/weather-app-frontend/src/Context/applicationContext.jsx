import React from "react";
import { useCookies } from "react-cookie";

const AppContext = React.createContext();

const AppContextProvider = ({ children }) => {
  const [cookies, setCookie, removeCookie] = useCookies(["userData"]);

  const setSession = (userData) => {
    setCookie("userData", userData, {
      path: "/",
      maxAge: 900,
    });
  };

  const getSession = () => {
    return cookies.userData || null;
  };

  const logout = () => {
    removeCookie("userData", { path: "/" });
  };

  return (
    <AppContext.Provider
      value={{
        setSession,
        getSession,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export { AppContext, AppContextProvider };
export default AppContextProvider;