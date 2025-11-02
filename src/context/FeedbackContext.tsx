import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import Feedback, { FeedbackType } from '../components/feedback/Feedback';

export interface FeedbackItem {
  id: string;
  type: FeedbackType;
  title: string;
  message: string;
  duration?: number;
}

interface FeedbackContextType {
  showFeedback: (feedback: Omit<FeedbackItem, 'id'>) => void;
  showError: (title: string, message: string, duration?: number) => void;
  showWarning: (title: string, message: string, duration?: number) => void;
  showInfo: (title: string, message: string, duration?: number) => void;
  showSuccess: (title: string, message: string, duration?: number) => void;
  hideFeedback: (id: string) => void;
  clearAllFeedback: () => void;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

interface FeedbackProviderProps {
  children: ReactNode;
  position?: 'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right' | 'bottom-center';
  maxItems?: number;
}

export const FeedbackProvider: React.FC<FeedbackProviderProps> = ({
  children,
  position = 'top-right',
  maxItems = 5
}) => {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);

  const generateId = () => {
    return `feedback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const showFeedback = useCallback((feedback: Omit<FeedbackItem, 'id'>) => {
    const id = generateId();
    const newFeedback: FeedbackItem = { ...feedback, id };

    setFeedbacks(prev => {
      const updated = [...prev, newFeedback];
      // Keep only the most recent items if maxItems is exceeded
      return updated.slice(-maxItems);
    });
  }, [maxItems]);

  const showError = useCallback((title: string, message: string, duration = 5000) => {
    showFeedback({ type: 'error', title, message, duration });
  }, [showFeedback]);

  const showWarning = useCallback((title: string, message: string, duration = 5000) => {
    showFeedback({ type: 'warning', title, message, duration });
  }, [showFeedback]);

  const showInfo = useCallback((title: string, message: string, duration = 5000) => {
    showFeedback({ type: 'info', title, message, duration });
  }, [showFeedback]);

  const showSuccess = useCallback((title: string, message: string, duration = 3000) => {
    showFeedback({ type: 'success', title, message, duration });
  }, [showFeedback]);

  const hideFeedback = useCallback((id: string) => {
    setFeedbacks(prev => prev.filter(feedback => feedback.id !== id));
  }, []);

  const clearAllFeedback = useCallback(() => {
    setFeedbacks([]);
  }, []);

  const contextValue: FeedbackContextType = {
    showFeedback,
    showError,
    showWarning,
    showInfo,
    showSuccess,
    hideFeedback,
    clearAllFeedback,
  };

  return (
    <FeedbackContext.Provider value={contextValue}>
      {children}
      
      {/* Feedback Container */}
      <div className={`feedback-${position}`}>
        {feedbacks.map((feedback) => (
          <Feedback
            key={feedback.id}
            type={feedback.type}
            title={feedback.title}
            message={feedback.message}
            duration={feedback.duration}
            onClose={() => hideFeedback(feedback.id)}
            show={true}
          />
        ))}
      </div>
    </FeedbackContext.Provider>
  );
};

export const useFeedback = (): FeedbackContextType => {
  const context = useContext(FeedbackContext);
  if (context === undefined) {
    throw new Error('useFeedback must be used within a FeedbackProvider');
  }
  return context;
};

export default FeedbackContext;
