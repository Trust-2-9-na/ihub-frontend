import React, { useEffect, useState } from 'react';
import { X, AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';

export type FeedbackType = 'error' | 'warning' | 'info' | 'success';

export interface FeedbackProps {
  type: FeedbackType;
  title: string;
  message: string;
  duration?: number; // Auto-hide duration in milliseconds (0 = no auto-hide)
  onClose?: () => void;
  show?: boolean;
  className?: string;
}

const Feedback: React.FC<FeedbackProps> = ({
  type,
  title,
  message,
  duration = 5000,
  onClose,
  show = true,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(show);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      setIsAnimating(true);
      
      // Auto-hide after duration if specified
      if (duration > 0) {
        const timer = setTimeout(() => {
          handleClose();
        }, duration);
        
        return () => clearTimeout(timer);
      }
    }
  }, [show, duration]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300); // Match animation duration
  };

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'error':
        return <AlertCircle className="w-5 h-5" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />;
      case 'info':
        return <Info className="w-5 h-5" />;
      case 'success':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  const getTypeClasses = () => {
    switch (type) {
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getIconClasses = () => {
    switch (type) {
      case 'error':
        return 'text-red-500';
      case 'warning':
        return 'text-yellow-500';
      case 'info':
        return 'text-blue-500';
      case 'success':
        return 'text-green-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div
      className={`
        feedback-container
        ${isAnimating ? 'feedback-show' : 'feedback-hide'}
        ${getTypeClasses()}
        ${className}
      `}
      role="alert"
      aria-live="polite"
    >
      <div className="feedback-content">
        <div className={`feedback-icon ${getIconClasses()}`}>
          {getIcon()}
        </div>
        
        <div className="feedback-text">
          <h4 className="feedback-title">{title}</h4>
          <p className="feedback-message">{message}</p>
        </div>
        
        <button
          onClick={handleClose}
          className="feedback-close"
          aria-label="Close feedback"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Feedback;
