"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken =
          localStorage.getItem("token") || localStorage.getItem("student_token");
        const storedUser = localStorage.getItem("student_user");

        if (storedToken) {
          setToken(storedToken);
          if (storedUser) {
            try {
              setUser(JSON.parse(storedUser));
            } catch {
              // ignore parse error
            }
          }
          // Verify with backend
          try {
            const res = await api.get("/getMyProfile");
            if (res.data?.success && res.data?.data) {
              setUser(res.data.data);
              localStorage.setItem("student_user", JSON.stringify(res.data.data));
            }
          } catch {
            // Token might be expired or backend error
          }
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      // Try /api/auth/login first, then /login fallback
      let res;
      try {
        res = await api.post("/api/auth/login", { email, password });
      } catch (err) {
        if (err.response?.status === 404) {
          res = await api.post("/login", { email, password });
        } else {
          throw err;
        }
      }

      if (res.data?.success) {
        const authToken = res.data.token;
        const authUser = res.data.user || res.data.data;

        setToken(authToken);
        setUser(authUser);
        localStorage.setItem("token", authToken);
        localStorage.setItem("student_token", authToken);
        localStorage.setItem("student_user", JSON.stringify(authUser));

        return { success: true, user: authUser };
      }
      return {
        success: false,
        message: res.data?.message || "Invalid credentials",
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          err.message ||
          "Failed to connect to authentication server",
      };
    }
  };

  // Register / Sign up handler
  const signup = async (formData) => {
    try {
      let res;
      try {
        res = await api.post("/api/auth/register", formData);
      } catch (err) {
        if (err.response?.status === 404) {
          res = await api.post("/register", formData);
        } else {
          throw err;
        }
      }

      if (res.data?.success) {
        return {
          success: true,
          message: res.data.message || "Registration successful! Please login.",
          requiresOtp: res.data.requiresOtp || Boolean(res.data.otpSent),
        };
      }
      return {
        success: false,
        message: res.data?.message || "Registration failed",
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          err.message ||
          "Registration failed. Please check inputs.",
      };
    }
  };

  // Logout handler
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("student_token");
    localStorage.removeItem("student_user");
    router.push("/login");
  };

  // Refresh current user data
  const refreshUser = async () => {
    try {
      const res = await api.get("/getMyProfile");
      if (res.data?.success && res.data?.data) {
        setUser(res.data.data);
        localStorage.setItem("student_user", JSON.stringify(res.data.data));
        return res.data.data;
      }
    } catch (err) {
      console.error("Refresh user error:", err);
    }
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        loading,
        login,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
