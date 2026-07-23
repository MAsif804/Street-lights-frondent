import { createContext, useContext, useState, type ReactNode, useEffect } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  setAuthenticated: (value: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Initialize from sessionStorage - check for either isAuthenticated or accessToken
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const stored = sessionStorage.getItem("isAuthenticated");
    const hasToken = !!sessionStorage.getItem("accessToken");
    return stored === "true" || hasToken;
  });

  // Update sessionStorage when authentication state changes
  useEffect(() => {
    sessionStorage.setItem("isAuthenticated", isAuthenticated.toString());
  }, [isAuthenticated]);

  // Check for token on mount and when it might change
  useEffect(() => {
    const checkToken = () => {
      const hasToken = !!sessionStorage.getItem("accessToken");
      if (hasToken && !isAuthenticated) {
        setIsAuthenticated(true);
      } else if (!hasToken && isAuthenticated) {
        setIsAuthenticated(false);
      }
    };

    checkToken();

    // Setup event listener to catch storage changes in other tabs/windows
    window.addEventListener("storage", checkToken);
    return () => window.removeEventListener("storage", checkToken);
  }, [isAuthenticated]);

  const setAuthenticated = (value: boolean) => {
    setIsAuthenticated(value);
  };

  const logout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("isAuthenticated");
    sessionStorage.removeItem("accessToken");
  };

  return <AuthContext.Provider value={{ isAuthenticated, setAuthenticated, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
