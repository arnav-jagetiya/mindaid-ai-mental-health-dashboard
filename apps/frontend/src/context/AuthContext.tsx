import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { User, UserProfile } from "@/types/user";
import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { setAccessToken, setupInterceptors } from "@/api/interceptors";
import { getStoredRefreshToken, setStoredRefreshToken, removeStoredRefreshToken, getStoredTheme } from "@/utils/storage";
import { useTheme } from "@/context/ThemeContext";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (tokens: { access_token: string; refresh_token: string }, userData: User) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfileState: (profile: UserProfile, explicitProfileUpdate?: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [accessTokenState, setAccessTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { setTheme } = useTheme();

  const handleSetAccessToken = useCallback((token: string | null) => {
    setAccessTokenState(token);
    setAccessToken(token);
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredRefreshToken()) {
        await apiClient.post(ENDPOINTS.auth.logout);
      }
    } catch {
      // Ignore network errors during logout
    } finally {
      removeStoredRefreshToken();
      handleSetAccessToken(null);
      setUser(null);
      setProfile(null);
    }
  }, [handleSetAccessToken]);

  // Setup Axios interceptors on mount
  useEffect(() => {
    setupInterceptors(logout);
  }, [logout]);

  const updateUserProfileState = useCallback((updatedProfile: UserProfile, explicitProfileUpdate = false) => {
    setProfile(updatedProfile);
    if (updatedProfile.preferred_theme) {
      const storedTheme = getStoredTheme();
      // Only overwrite local theme if explicitly updated by user in settings or no local selection exists
      if (explicitProfileUpdate || !storedTheme) {
        const themeMap: Record<string, "light" | "dark" | "system"> = {
          LIGHT: "light",
          DARK: "dark",
          SYSTEM: "system",
        };
        const normalizedTheme = themeMap[updatedProfile.preferred_theme] || "system";
        setTheme(normalizedTheme);
      }
    }
  }, [setTheme]);

  const fetchProfileAndUser = useCallback(async () => {
    try {
      const [meRes, profRes] = await Promise.all([
        apiClient.get(ENDPOINTS.auth.me),
        apiClient.get(ENDPOINTS.profile.base),
      ]);

      if (meRes.data?.data) setUser(meRes.data.data);
      if (profRes.data?.data) updateUserProfileState(profRes.data.data, false);
    } catch (e) {
      console.error("Failed to restore user session details:", e);
    }
  }, [updateUserProfileState]);

  const login = async (tokens: { access_token: string; refresh_token: string }, userData: User) => {
    setStoredRefreshToken(tokens.refresh_token);
    handleSetAccessToken(tokens.access_token);
    setUser(userData);
    await fetchProfileAndUser();
  };

  // Restore session on application boot
  useEffect(() => {
    const restoreSession = async () => {
      const storedRefreshToken = getStoredRefreshToken();
      if (!storedRefreshToken) {
        setIsLoading(false);
        return;
      }

      try {
        const refreshRes = await apiClient.post(ENDPOINTS.auth.refresh, {
          refresh_token: storedRefreshToken,
        });

        const dataPayload = refreshRes.data?.data;
        const newAccessToken = dataPayload?.access_token || dataPayload?.tokens?.access_token;
        const newRefreshToken = dataPayload?.refresh_token || dataPayload?.tokens?.refresh_token;

        if (newAccessToken) {
          if (newRefreshToken) {
            setStoredRefreshToken(newRefreshToken);
          }
          handleSetAccessToken(newAccessToken);
          await fetchProfileAndUser();
        } else {
          removeStoredRefreshToken();
        }
      } catch (err) {
        console.error("Session restoration error:", err);
        removeStoredRefreshToken();
        handleSetAccessToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, [handleSetAccessToken, fetchProfileAndUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        accessToken: accessTokenState,
        isAuthenticated: Boolean(accessTokenState),
        isLoading,
        login,
        logout,
        updateUserProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
