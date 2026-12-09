import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getSupabaseClient } from "../lib/supabaseClient.js";
import { isLocalDataMode } from "../services/dataProvider.js";
import { getLocalAdminUser } from "../services/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    status: "loading",
    user: null,
    error: null,
  });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    if (isLocalDataMode()) {
      function syncLocalSession() {
        const user = getLocalAdminUser();
        setAuth({
          status: user ? "authorized" : "signed-out",
          user,
          error: null,
        });
      }

      syncLocalSession();
      window.addEventListener("portfolio:auth-changed", syncLocalSession);
      window.addEventListener("storage", syncLocalSession);

      return () => {
        active = false;
        window.removeEventListener("portfolio:auth-changed", syncLocalSession);
        window.removeEventListener("storage", syncLocalSession);
      };
    }

    let requestId = 0;
    let client;

    try {
      client = getSupabaseClient();
    } catch (error) {
      setAuth({
        status: "error",
        user: null,
        error:
          error instanceof Error
            ? error.message
            : "Supabase authentication could not be configured.",
      });

      return () => {
        active = false;
      };
    }

    async function verifyAdmin(session) {
      const currentRequestId = ++requestId;

      if (!session) {
        setAuth({ status: "signed-out", user: null, error: null });
        return;
      }

      setAuth({
        status: "checking-admin",
        user: session.user,
        error: null,
      });

      try {
        const { data, error } = await client.rpc("is_admin");

        if (!active || currentRequestId !== requestId) {
          return;
        }

        if (error) {
          setAuth({
            status: "error",
            user: session.user,
            error: `Could not verify administrator access: ${error.message}`,
          });
          return;
        }

        if (data !== true) {
          setAuth({
            status: "unauthorized",
            user: session.user,
            error: "This account is not authorized to access the admin dashboard.",
          });
          return;
        }

        setAuth({ status: "authorized", user: session.user, error: null });
      } catch (error) {
        if (active && currentRequestId === requestId) {
          setAuth({
            status: "error",
            user: session.user,
            error:
              error instanceof Error
                ? `Could not verify administrator access: ${error.message}`
                : "Could not verify administrator access.",
          });
        }
      }
    }

    const initialSessionRequestId = ++requestId;
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => {
        if (active) {
          void verifyAdmin(session);
        }
      }, 0);
    });

    client.auth
      .getSession()
      .then(({ data: sessionData, error }) => {
        if (!active || initialSessionRequestId !== requestId) {
          return;
        }

        if (error) {
          setAuth({
            status: "error",
            user: null,
            error: `Could not restore the administrator session: ${error.message}`,
          });
          return;
        }

        void verifyAdmin(sessionData.session);
      })
      .catch((error) => {
        if (active && initialSessionRequestId === requestId) {
          setAuth({
            status: "error",
            user: null,
            error:
              error instanceof Error
                ? `Could not restore the administrator session: ${error.message}`
                : "Could not restore the administrator session.",
          });
        }
      });

    return () => {
      active = false;
      requestId += 1;
      data.subscription.unsubscribe();
    };
  }, [retryCount]);

  const retry = useCallback(() => {
    setAuth({ status: "loading", user: null, error: null });
    setRetryCount((count) => count + 1);
  }, []);

  const value = useMemo(
    () => ({ ...auth, retry }),
    [auth, retry],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}
