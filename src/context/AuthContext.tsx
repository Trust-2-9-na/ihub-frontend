"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import { tokenStorage, TokenData } from "../lib/utils/tokenStorage";
import { apiClient } from "../lib/api/apiClient";

export interface User {
  id: string;
  username: string;
  email: string;
  role: "student" | "mentor" | "supervisor" | "admin";
  image?: string;
  googleId?: string;
  // Profile fields
  first_name?: string;
  last_name?: string;
  phone?: string;
  address?: string;
  bio?: string;
  // Student fields
  school?: string;
  program?: string;
  year_of_study?: string;
  // Mentor/Supervisor fields
  department?: string;
  organization?: string;
  expertise?: string;
  years_exp?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (tokenData: TokenData) => void;
  logout: () => Promise<void>;
  isGoogleUser: boolean;
  isLoading: boolean;
  refreshToken: () => Promise<boolean>;
  isTokenValid: () => boolean;
  getTimeUntilExpiry: () => number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Define functions first to avoid hoisting issues
  const login = useCallback((tokenData: TokenData) => {
    try {
      // Store token data securely
      tokenStorage.setTokenData(tokenData);
      
      // Update state
      setUser(tokenData.user);
      setToken(tokenData.token);
    } catch (error) {
      console.error('Error during login:', error);
      throw new Error('Failed to store authentication data');
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      // Use API client logout to invalidate tokens on server
      await apiClient.logout();
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      // Clear local state and storage
      setUser(null);
      setToken(null);
      tokenStorage.clearTokenData();
    }
  }, []);

  const refreshToken = useCallback(async (): Promise<boolean> => {
    try {
      const success = await apiClient.refreshToken();
      if (success) {
        // Update state with new token data
        const tokenData = tokenStorage.getTokenData();
        if (tokenData) {
          setUser(tokenData.user);
          setToken(tokenData.token);
        }
      }
      return success;
    } catch (error) {
      console.error('Error refreshing token:', error);
      return false;
    }
  }, []);

  // Load authentication state from secure storage
  useEffect(() => {
    const loadAuthState = () => {
      try {
        console.log('🔄 Loading authentication state...');
        const tokenData = tokenStorage.getTokenData();
        
        if (tokenData && tokenStorage.isTokenValid()) {
          console.log('✅ Valid token found, setting user state');
          setUser(tokenData.user);
          setToken(tokenData.token);
        } else {
          console.log('❌ No valid token found, clearing state');
          // Token is invalid or expired, clear state
          setUser(null);
          setToken(null);
          tokenStorage.clearTokenData();
        }
      } catch (error) {
        console.error('Error loading auth state:', error);
        setUser(null);
        setToken(null);
        tokenStorage.clearTokenData();
      } finally {
        console.log('🏁 Authentication state loading complete');
        setIsLoading(false);
      }
    };

    loadAuthState();
  }, []);

  // Set up token refresh timer and expiration check
  useEffect(() => {
    if (!user || !token) return;

    const checkTokenStatus = () => {
      // Check if token is still valid
      if (!tokenStorage.isTokenValid()) {
        console.warn('Token has expired, logging out user');
        logout();
        return;
      }

      // Check if token needs refresh
      if (tokenStorage.needsRefresh()) {
        // Only attempt refresh if refresh token is available
        const tokenData = tokenStorage.getTokenData();
        if (tokenData?.refreshToken) {
          refreshToken();
        } else {
          // No refresh token available, logout user when token expires
          console.warn('No refresh token available, user will be logged out when token expires');
        }
      }
    };

    // Check immediately
    checkTokenStatus();

    // Set up interval to check every minute
    const interval = setInterval(checkTokenStatus, 60000);

    return () => clearInterval(interval);
  }, [user, token, refreshToken, logout]);

  const isTokenValid = useCallback((): boolean => {
    return tokenStorage.isTokenValid();
  }, []);

  const getTimeUntilExpiry = useCallback((): number => {
    return tokenStorage.getTimeUntilExpiry();
  }, []);

  const isGoogleUser = user?.googleId ? true : false;

  return (
    <SessionProvider>
      <AuthContext.Provider value={{ 
        user, 
        token, 
        login, 
        logout, 
        isGoogleUser, 
        isLoading, 
        refreshToken, 
        isTokenValid, 
        getTimeUntilExpiry 
      }}>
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
