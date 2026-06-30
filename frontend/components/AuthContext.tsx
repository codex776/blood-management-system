"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  blood_type?: string | null;
  weight?: number | null;
  last_donation_date?: string | null;
  zone?: string | null;
  profile_image?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();
  const pathname = usePathname();

  // Load token and fetch user on startup
  useEffect(() => {
    let cancelled = false;
    async function loadUser() {
      const storedToken = localStorage.getItem("bdms_token");
      if (storedToken) {
        setToken(storedToken);
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8000);
          const res = await fetch("/api/auth/me", {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          });
          clearTimeout(timeoutId);
          if (!cancelled && res.ok) {
            const userData = await res.json();
            setUser(userData);
          } else if (!cancelled) {
            localStorage.removeItem("bdms_token");
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          if (!cancelled) {
            console.error("Failed to fetch user:", error);
            localStorage.removeItem("bdms_token");
            setToken(null);
            setUser(null);
          }
        }
      }
      if (!cancelled) setLoading(false);
    }
    loadUser();
    return () => { cancelled = true; };
  }, []);

  // Protect dashboard routes
  useEffect(() => {
    if (loading) return;

    const isDashboardRoute =
      pathname.startsWith("/donor") ||
      pathname.startsWith("/doctor") ||
      pathname.startsWith("/lab-manager") ||
      pathname.startsWith("/lab-tech") ||
      pathname.startsWith("/zonal");

    if (isDashboardRoute && !user) {
      router.push("/login");
    } else if (user) {
      // Prevent access to incorrect dashboards
      if (pathname.startsWith("/donor") && user.role !== "donor") {
        router.push(getDashboardHome(user.role));
      } else if (pathname.startsWith("/doctor") && user.role !== "doctor") {
        router.push(getDashboardHome(user.role));
      } else if (pathname.startsWith("/lab-manager") && user.role !== "lab-manager") {
        router.push(getDashboardHome(user.role));
      } else if (pathname.startsWith("/lab-tech") && user.role !== "lab-tech") {
        router.push(getDashboardHome(user.role));
      } else if (pathname.startsWith("/zonal") && user.role !== "zonal") {
        router.push(getDashboardHome(user.role));
      }
      
      // If user lands on login or register while authenticated, redirect to dashboard
      if (pathname === "/login" || pathname === "/register") {
        router.push(getDashboardHome(user.role));
      }
    }
  }, [user, pathname, loading, router]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const loginController = new AbortController();
      const loginTimeout = setTimeout(() => loginController.abort(), 10000);
      const res = await fetch("/api/auth/login", {
        signal: loginController.signal,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });
      clearTimeout(loginTimeout);

      if (!res.ok) return false;

      const data = await res.json();
      const accessToken = data.access_token;
      
      localStorage.setItem("bdms_token", accessToken);
      setToken(accessToken);

      // Fetch user profile immediately
      const userController = new AbortController();
      const userTimeout = setTimeout(() => userController.abort(), 8000);
      const userRes = await fetch("/api/auth/me", {
        signal: userController.signal,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      clearTimeout(userTimeout);
      
      if (userRes.ok) {
        const userData = await userRes.json();
        setUser(userData);
        router.push(getDashboardHome(userData.role));
        return true;
      }
      return false;
    } catch (err) {
      console.error("Login failed:", err);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("bdms_token");
    setToken(null);
    setUser(null);
    router.push("/login");
  };

  const updateUser = (updatedUser: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updatedUser });
    }
  };

  function getDashboardHome(role: string): string {
    switch (role) {
      case "donor":
        return "/donor";
      case "doctor":
        return "/doctor";
      case "lab-manager":
        return "/lab-manager";
      case "lab-tech":
        return "/lab-tech";
      case "zonal":
        return "/zonal";
      default:
        return "/";
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser }}>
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
