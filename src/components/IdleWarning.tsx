import React, { useState, useEffect } from 'react';
import styles from '../styles/componentStyles/IdleWarning.module.css';
import { Buttons } from './buttons/index';

interface IdleWarningProps {
  isVisible: boolean;
  timeLeft: number;
  onStayLoggedIn: () => void;
  onLogout: () => void;
}

export default function IdleWarning({ 
  isVisible, 
  timeLeft, 
  onStayLoggedIn, 
  onLogout 
}: IdleWarningProps) {
  const [displayTime, setDisplayTime] = useState(timeLeft);

  useEffect(() => {
    setDisplayTime(timeLeft);
  }, [timeLeft]);

  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(() => {
      setDisplayTime(prev => {
        if (prev <= 1) {
          onLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isVisible, onLogout]);

  if (!isVisible) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.warningModal}>
        <div className={styles.icon}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className={styles.title}>Session Timeout Warning</h3>
        <p className={styles.message}>
          You have been inactive for a while. You will be automatically logged out in{' '}
          <span className={styles.countdown}>{displayTime}</span> seconds.
        </p>
        <div className={styles.buttons}>
          <Buttons 
            variant="contained"
            color="success"
            onClick={onStayLoggedIn}
          >
            Stay Logged In
          </Buttons>
          <Buttons 
            variant="outlined"
            color="error"
            onClick={onLogout}
          >
            Logout Now
          </Buttons>
        </div>
      </div>
    </div>
  );
}
