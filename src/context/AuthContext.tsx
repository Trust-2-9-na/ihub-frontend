"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import Cookies from "js-cookie";
import { SessionProvider } from "next-auth/react";

export interface User {
  id: string;
  username: string;
  email: string;
  role: "student" | "mentor" | "supervisor" | "admin";
  image?: string;
  googleId?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: ({ token, user }: { token: string; user: User }) => void;
  logout: () => void;
  isGoogleUser: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = Cookies.get("token");
    const storedUser = Cookies.get("user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = ({ token, user }: { token: string; user: User }) => {
    setUser(user);
    setToken(token);
    Cookies.set("token", token, { expires: 1 });
    Cookies.set("user", JSON.stringify(user), { expires: 1 });
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    Cookies.remove("token");
    Cookies.remove("user");
  };

  const isGoogleUser = user?.googleId ? true : false;

  return (
    <SessionProvider>
      <AuthContext.Provider value={{ user, token, login, logout, isGoogleUser }}>
        {children}
      </AuthContext.Provider>
    </SessionProvider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
