const REFRESH_TOKEN_KEY = "refresh_token";
const THEME_KEY = "app_theme";

export function getStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredRefreshToken(token: string): void {
  try {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } catch (e) {
    console.error("Failed to store refresh token in localStorage:", e);
  }
}

export function removeStoredRefreshToken(): void {
  try {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch (e) {
    console.error("Failed to remove refresh token from localStorage:", e);
  }
}

export function getStoredTheme(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

export function setStoredTheme(theme: string): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    console.error("Failed to store theme in localStorage:", e);
  }
}
