import React, { useState, useEffect } from 'react';
import { useIdleTimeout } from '../hooks/useIdleTimeout';
import { useAuth } from '../context/AuthContext';
import IdleWarning from './IdleWarning';

interface IdleTimeoutProviderProps {
  children: React.ReactNode;
}

export default function IdleTimeoutProvider({ children }: IdleTimeoutProviderProps) {
  const { user, logout } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [warningTimeLeft, setWarningTimeLeft] = useState(60); // 60 seconds warning

  // 15 minutes = 15 * 60 * 1000 milliseconds
  const IDLE_TIMEOUT = 15 * 60 * 1000;
  // Warning appears 1 minute before logout
  const WARNING_TIME = 60 * 1000;

  const { resetTimeout } = useIdleTimeout({
    timeout: IDLE_TIMEOUT - WARNING_TIME, // Start warning 1 minute before logout
    onIdle: () => {
      if (user) {
        setShowWarning(true);
        setWarningTimeLeft(60);
      }
    }
  });

  const handleStayLoggedIn = () => {
    setShowWarning(false);
    resetTimeout();
  };

  const handleLogout = () => {
    setShowWarning(false);
    logout();
  };

  // Reset warning when user becomes active
  useEffect(() => {
    if (showWarning) {
      setShowWarning(false);
    }
  }, [resetTimeout]);

  return (
    <>
      {children}
      {user && (
        <IdleWarning
          isVisible={showWarning}
          timeLeft={warningTimeLeft}
          onStayLoggedIn={handleStayLoggedIn}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
