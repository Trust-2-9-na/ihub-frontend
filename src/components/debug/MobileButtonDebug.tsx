import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function MobileButtonDebug() {
  const { user } = useAuth();

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      top: '60px',
      right: '10px',
      background: 'rgba(0,0,0,0.8)',
      color: 'white',
      padding: '10px',
      borderRadius: '5px',
      fontSize: '12px',
      zIndex: 9999,
      maxWidth: '200px'
    }}>
      <div><strong>Debug Info:</strong></div>
      <div>User: {user ? user.username : 'Not logged in'}</div>
      <div>Role: {user?.role || 'N/A'}</div>
      <div>Screen: {typeof window !== 'undefined' ? window.innerWidth : 'SSR'}</div>
      <div>Is Mobile: {typeof window !== 'undefined' ? window.innerWidth < 768 : 'SSR'}</div>
    </div>
  );
}
