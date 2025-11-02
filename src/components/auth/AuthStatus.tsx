"use client";
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Link from 'next/link';

export default function AuthStatus() {
  const { user, token, isTokenValid, getTimeUntilExpiry } = useAuth();
  
  if (!user || !token) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-yellow-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <h3 className="text-sm font-medium text-yellow-800">Not Authenticated</h3>
            <p className="text-sm text-yellow-700 mt-1">
              You need to log in to access admin features. 
              <Link href="/auth/login" className="text-yellow-800 underline hover:text-yellow-900 ml-1">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  if (!isTokenValid()) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <div>
            <h3 className="text-sm font-medium text-red-800">Session Expired</h3>
            <p className="text-sm text-red-700 mt-1">
              Your session has expired. Please log in again.
              <Link href="/auth/login" className="text-red-800 underline hover:text-red-900 ml-1">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  const timeUntilExpiry = getTimeUntilExpiry();
  const hoursUntilExpiry = Math.floor(timeUntilExpiry / (1000 * 60 * 60));
  const minutesUntilExpiry = Math.floor((timeUntilExpiry % (1000 * 60 * 60)) / (1000 * 60));
  
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-green-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <div>
            <h3 className="text-sm font-medium text-green-800">Authenticated</h3>
            <p className="text-sm text-green-700">
              Logged in as <span className="font-medium">{user.username}</span> ({user.role})
              {user.adminType && <span className="ml-1 text-xs bg-green-200 text-green-800 px-2 py-1 rounded">{user.adminType}</span>}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-green-600">
            Session expires in {hoursUntilExpiry}h {minutesUntilExpiry}m
          </p>
        </div>
      </div>
    </div>
  );
}
