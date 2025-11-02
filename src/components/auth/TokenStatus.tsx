/**
 * Token Status Component
 * Shows users their authentication status and token expiration info
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Clock, Shield, AlertTriangle, CheckCircle } from 'lucide-react';

import { Buttons } from '../buttons/index';
interface TokenStatusProps {
  showDetails?: boolean;
  className?: string;
}

export default function TokenStatus({ showDetails = false, className = '' }: TokenStatusProps) {
  const { isTokenValid, getTimeUntilExpiry, refreshToken } = useAuth();
  const [timeUntilExpiry, setTimeUntilExpiry] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      setTimeUntilExpiry(getTimeUntilExpiry());
    };

    // Update immediately
    updateTime();

    // Update every minute
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, [getTimeUntilExpiry]);

  const formatTime = (milliseconds: number): string => {
    const minutes = Math.floor(milliseconds / 60000);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours > 0) {
      return `${hours}h ${remainingMinutes}m`;
    }
    return `${minutes}m`;
  };

  const getStatusColor = (): string => {
    if (!isTokenValid()) return 'text-red-600';
    
    const minutes = Math.floor(timeUntilExpiry / 60000);
    if (minutes <= 5) return 'text-orange-600';
    if (minutes <= 15) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusIcon = () => {
    if (!isTokenValid()) return <AlertTriangle size={16} />;
    
    const minutes = Math.floor(timeUntilExpiry / 60000);
    if (minutes <= 5) return <AlertTriangle size={16} />;
    if (minutes <= 15) return <Clock size={16} />;
    return <CheckCircle size={16} />;
  };

  const getStatusText = (): string => {
    if (!isTokenValid()) return 'Session expired';
    
    const minutes = Math.floor(timeUntilExpiry / 60000);
    if (minutes <= 5) return 'Session expiring soon';
    if (minutes <= 15) return 'Session expires soon';
    return 'Session active';
  };

  const handleRefreshToken = async () => {
    setIsRefreshing(true);
    try {
      await refreshToken();
    } catch (error) {
      console.error('Failed to refresh token:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  if (!showDetails) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Shield size={16} className={getStatusColor()} />
        <span className={`text-sm ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900">Session Status</h3>
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <span className={`text-sm font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </span>
        </div>
      </div>

      {isTokenValid() && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Time until expiry:</span>
            <span className={`text-sm font-medium ${getStatusColor()}`}>
              {formatTime(timeUntilExpiry)}
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-1000 ${
                timeUntilExpiry <= 5 * 60 * 1000
                  ? 'bg-red-500'
                  : timeUntilExpiry <= 15 * 60 * 1000
                  ? 'bg-orange-500'
                  : 'bg-green-500'
              }`}
              style={{
                width: `${Math.min(100, (timeUntilExpiry / (60 * 60 * 1000)) * 100)}%`
              }}
            />
          </div>

          <Buttons variant="contained" color="add" onClick={handleRefreshToken}
            disabled={isRefreshing}
            
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh Session'}
          </Buttons>
        </div>
      )}

      {!isTokenValid() && (
        <div className="text-center py-4">
          <p className="text-sm text-gray-600 mb-3">
            Your session has expired. Please log in again.
          </p>
          <Buttons onClick={() => window.location.href = '/auth/login'}
            className="bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors"
          >
            Go to Login
          </Buttons>
        </div>
      )}
    </div>
  );
}
