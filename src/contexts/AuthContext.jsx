import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getLocalAdminUser } from "../services/authService.js";

const AuthContext = createContext(null);

function getLocalAuthState() {
  const user = getLocalAdminUser();
  return {
    status: user ? "authorized" : "signed-out",
    user,
    error: null,
  };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    status: "loading",
    user: null,
    error: null,
  });

  useEffect(() => {
    function syncLocalSession() {
      setAuth(getLocalAuthState());
    }

    syncLocalSession();
    window.addEventListener("portfolio:auth-changed", syncLocalSession);
    window.addEventListener("storage", syncLocalSession);

    return () => {
      window.removeEventListener("portfolio:auth-changed", syncLocalSession);
      window.removeEventListener("storage", syncLocalSession);
    };
  }, []);

  const retry = useCallback(() => {
    setAuth(getLocalAuthState());
  }, []);

  const value = useMemo(() => ({ ...auth, retry }), [auth, retry]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}
