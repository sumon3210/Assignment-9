import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "../types";
import toast from "react-hot-toast";
import { apiFetch } from "../lib/api";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  registerUser: (name: string, email: string, password: string, photoURL?: string) => Promise<boolean>;
  googleLogin: (name: string, email: string, photoURL?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check login persistence on reload
  const refreshUser = async () => {
    try {
      const res = await apiFetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error("Failed to check auth state:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.token) {
          localStorage.setItem("studynook_token", data.token);
        }
        setUser(data.user);
        toast.success(data.message || "Welcome back to StudyNook!");
        return true;
      } else {
        toast.error(data.message || "Invalid credentials. Please try again.");
        return false;
      }
    } catch (err) {
      toast.error("Network error. Unable to perform login.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (name: string, email: string, password: string, photoURL?: string): Promise<boolean> => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, photoURL }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Account registered successfully! Please login.");
        return true;
      } else {
        toast.error(data.message || "Registration failed.");
        return false;
      }
    } catch (err) {
      toast.error("Network error. Unable to register.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (name: string, email: string, photoURL?: string) => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/auth/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, photoURL }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.token) {
          localStorage.setItem("studynook_token", data.token);
        }
        setUser(data.user);
        toast.success(data.message || "Successfully signed in with Google!");
      } else {
        toast.error(data.message || "Google authentication failed.");
      }
    } catch (err) {
      toast.error("Network connectivity issue with Google Login services.");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        localStorage.removeItem("studynook_token");
        setUser(null);
        toast.success("Logged out successfully. See you soon!");
      } else {
        toast.error("Logout failed on server.");
      }
    } catch (err) {
      toast.error("Network error during logout.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, registerUser, googleLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
