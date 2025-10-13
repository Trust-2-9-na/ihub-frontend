"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { tokenStorage, TokenData } from "../lib/utils/tokenStorage";
import { apiClient } from "../lib/api/apiClient";

export interface User {
  id: string;
  username: string;
  email: string;
  role: "student" | "mentor" | "supervisor" | "admin";
  adminType?: "SystemAdmin" | "OpsAdmin"; // Add adminType for admin users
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

// Helper function to normalize user data
const normalizeUserData = (user: any): User | null => {
  if (!user) return null;
  
  console.log('🔄 Normalizing user data - Input:', user);
  
  const normalizedRole = user.role?.toLowerCase();
  let role: "student" | "mentor" | "supervisor" | "admin" = user.role;
  let adminType = user.adminType;
  
  console.log('🔄 Normalizing user data - normalizedRole:', normalizedRole);
  console.log('🔄 Normalizing user data - original role:', user.role);
  console.log('🔄 Normalizing user data - original adminType:', adminType);
  
  // Normalize role to handle case variations and different role formats
  if (normalizedRole === 'systemadmin' || normalizedRole === 'opsadmin') {
    role = 'admin';
    // Set adminType based on the original role if it wasn't already set
    if (!adminType) {
      adminType = normalizedRole === 'systemadmin' ? 'SystemAdmin' : 'OpsAdmin';
    }
    console.log('🔄 Normalizing user data - Mapped to admin role with adminType:', adminType);
  } else if (['student', 'mentor', 'supervisor', 'admin'].includes(normalizedRole)) {
    role = normalizedRole as "student" | "mentor" | "supervisor" | "admin";
    console.log('🔄 Normalizing user data - Using standard role:', role);
  }
  
  const result = {
    ...user,
    role,
    adminType
  };
  
  console.log('🔄 Normalizing user data - Result:', result);
  return result;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Define functions first to avoid hoisting issues
  const login = useCallback((tokenData: TokenData) => {
    try {
      console.log('🔐 Login - Raw tokenData:', tokenData);
      console.log('🔐 Login - Raw user data:', tokenData.user);
      
      // Store token data securely
      tokenStorage.setTokenData(tokenData);
      
      // Update state with normalized user data
      const normalizedUser = normalizeUserData(tokenData.user);
      console.log('🔐 Login - Normalized user:', normalizedUser);
      setUser(normalizedUser);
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
          // Normalize user data when refreshing token
          const normalizedUser = normalizeUserData(tokenData.user);
          setUser(normalizedUser);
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
        const tokenData = tokenStorage.getTokenData();
        
        if (tokenData && tokenStorage.isTokenValid()) {
          // Normalize user data when loading from storage
          const normalizedUser = normalizeUserData(tokenData.user);
          setUser(normalizedUser);
          setToken(tokenData.token);
        } else {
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
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
