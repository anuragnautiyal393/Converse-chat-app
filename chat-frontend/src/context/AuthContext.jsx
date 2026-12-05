import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";
import { loginUser, registerUser, fetchCurrentUser } from "../api/authApi";
import { registerUnauthorizedHandler } from "../api/axiosClient";
import { connectSocket, disconnectSocket } from "../api/socketClient";

export const AuthContext = createContext(null);

const TOKEN_KEY = "token";
const USER_KEY = "authUser";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const persistSession = useCallback((nextUser, nextToken) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    }
    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    }
    setUser(nextUser);
    setToken(nextToken);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setToken(null);
    disconnectSocket();
  }, []);

  const logout = useCallback(
    (options = {}) => {
      clearSession();
      if (!options.silent) {
        toast("Signed out.");
      }
    },
    [clearSession],
  );

  // If the backend ever returns 401 (expired/invalid token), drop the session everywhere.
  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSession();
    });
  }, [clearSession]);

  // On first load, validate any stored token against the backend and
  // open the socket connection if it's still good.
  useEffect(() => {
    async function bootstrap() {
      const storedToken = localStorage.getItem(TOKEN_KEY);

      if (!storedToken) {
        setIsBootstrapping(false);
        return;
      }
      try {
        const freshUser = await fetchCurrentUser();

        if (!freshUser) {
          throw new Error("Could not restore the user session");
        }

        persistSession(freshUser, storedToken);
        connectSocket(storedToken);
      } catch (err) {
        console.error("BOOTSTRAP ERROR:", err);
      } finally {
        setIsBootstrapping(false);
      }
    }
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const response = await loginUser({ email, password });
      const nextUser = response.user;
      const nextToken = response.token;

      persistSession(nextUser, nextToken);
      if (nextToken) connectSocket(nextToken);
      return nextUser;
    },
    [persistSession],
  );

  const register = useCallback(
    async ({ username, email, password }) => {
      const data = await registerUser({ username, email, password });

      const nextToken = data.token;

      const nextUser = data.user;

      persistSession(nextUser, nextToken);

      if (nextToken) connectSocket(nextToken);

      return nextUser;
    },
    [persistSession],
  );

  const updateUserLocal = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isBootstrapping,
      login,
      register,
      logout,
      updateUserLocal,
    }),
    [user, token, isBootstrapping, login, register, logout, updateUserLocal],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
