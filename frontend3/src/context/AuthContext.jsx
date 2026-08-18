import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as authService from "../services/auth.service";
import * as userService from "../services/user.service";
import {
  loadSession,
  saveSession,
  clearSession,
  isRemembered,
} from "../services/sessionStore";
import { SESSION_EXPIRED_EVENT } from "../services/api";
import { useToast } from "../hooks/useToast";

/**
 * AuthContext
 * Backed by the real QuickBite API.
 */
export const AuthContext = createContext(null);

function publicUser(user) {
  if (!user) return null;

  // eslint-disable-next-line no-unused-vars
  const { password, ...safe } = user;

  return safe;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());
  const [isLoading, setIsLoading] = useState(false);
  const [isBooting, setIsBooting] = useState(true);

  const hasVerifiedBoot = useRef(false);
  const { showToast } = useToast();

  // Handle expired/invalid sessions globally.
  useEffect(() => {
    function handleSessionExpired() {
      setSession((prev) => {
        if (!prev) return prev;

        clearSession();

        showToast(
          "Your session has expired. Please log in again.",
          "error"
        );

        return null;
      });
    }

    window.addEventListener(
      SESSION_EXPIRED_EVENT,
      handleSessionExpired
    );

    return () =>
      window.removeEventListener(
        SESSION_EXPIRED_EVENT,
        handleSessionExpired
      );
  }, [showToast]);

  // Verify persisted session when the application boots.
  useEffect(() => {
    if (hasVerifiedBoot.current) return;

    hasVerifiedBoot.current = true;

    let cancelled = false;

    async function verify() {
      const persisted = loadSession();

      if (!persisted?.token) {
        setIsBooting(false);
        return;
      }

      try {
        const freshUser = await userService.getCurrentUser();

        if (cancelled) return;

        const nextSession = {
          user: publicUser(freshUser),
          token: persisted.token,
        };

        setSession(nextSession);

        saveSession(nextSession, isRemembered());
      } catch {
        if (cancelled) return;

        clearSession();
        setSession(null);
      } finally {
        // IMPORTANT:
        // Do not gate this behind `cancelled`.
        // React StrictMode can cancel the first effect invocation
        // during development, which could otherwise leave booting
        // permanently stuck at true.
        setIsBooting(false);
      }
    }

    verify();

    return () => {
      cancelled = true;
    };
  }, []);

  const persistSession = (nextSession, rememberMe) => {
    setSession(nextSession);
    saveSession(nextSession, rememberMe);
  };

  const register = useCallback(
    async ({ name, email, password }) => {
      setIsLoading(true);

      try {
        const { user, accessToken } =
          await authService.registerUser({
            name,
            email,
            password,
          });

        const safeUser = publicUser(user);

        persistSession(
          {
            user: safeUser,
            token: accessToken,
          },
          true
        );

        return {
          success: true,
          user: safeUser,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message,
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const login = useCallback(
    async ({ email, password, rememberMe = false }) => {
      setIsLoading(true);

      try {
        const { user, accessToken } =
          await authService.loginUser({
            email,
            password,
          });

        const safeUser = publicUser(user);

        persistSession(
          {
            user: safeUser,
            token: accessToken,
          },
          rememberMe
        );

        return {
          success: true,
          user: safeUser,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message,
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(() => {
    // Fire-and-forget logout request.
    authService.logoutUser().catch(() => {});

    clearSession();
    setSession(null);
  }, []);

  const forgotPassword = useCallback(async (email) => {
    setIsLoading(true);

    try {
      const { message, resetToken } =
        await authService.forgotPassword(email);

      const demoResetPath = resetToken
        ? `/reset-password?token=${resetToken}`
        : undefined;

      return {
        success: true,
        message,
        demoResetPath,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetPassword = useCallback(
    async ({ token, password }) => {
      setIsLoading(true);

      try {
        const message =
          await authService.resetPassword({
            token,
            password,
          });

        return {
          success: true,
          message,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message,
        };
      } finally {
        // This must remain isLoading.
        // It must NOT be isBooting.
        setIsLoading(false);
      }
    },
    []
  );

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.user),
      isLoading,
      isBooting,
      register,
      login,
      logout,
      forgotPassword,
      resetPassword,
    }),
    [
      session,
      isLoading,
      isBooting,
      register,
      login,
      logout,
      forgotPassword,
      resetPassword,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}