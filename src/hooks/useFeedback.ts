import { useCallback } from 'react';
import { useFeedback as useFeedbackContext } from '../context/FeedbackContext';

export interface FeedbackOptions {
  duration?: number;
  title: string;
  message: string;
}

export const useFeedback = () => {
  const {
    showError: contextShowError,
    showWarning: contextShowWarning,
    showInfo: contextShowInfo,
    showSuccess: contextShowSuccess,
    showFeedback: contextShowFeedback,
    hideFeedback,
    clearAllFeedback,
  } = useFeedbackContext();

  const showError = useCallback((title: string, message: string, duration = 5000) => {
    contextShowError(title, message, duration);
  }, [contextShowError]);

  const showWarning = useCallback((title: string, message: string, duration = 5000) => {
    contextShowWarning(title, message, duration);
  }, [contextShowWarning]);

  const showInfo = useCallback((title: string, message: string, duration = 5000) => {
    contextShowInfo(title, message, duration);
  }, [contextShowInfo]);

  const showSuccess = useCallback((title: string, message: string, duration = 3000) => {
    contextShowSuccess(title, message, duration);
  }, [contextShowSuccess]);

  const showFeedback = useCallback((options: FeedbackOptions & { type: 'error' | 'warning' | 'info' | 'success' }) => {
    contextShowFeedback({
      type: options.type,
      title: options.title,
      message: options.message,
      duration: options.duration,
    });
  }, [contextShowFeedback]);

  // Convenience methods for common use cases
  const showValidationError = useCallback((message: string) => {
    showError('Validation Error', message);
  }, [showError]);

  const showNetworkError = useCallback((message: string = 'Network error. Please check your connection.') => {
    showError('Connection Error', message);
  }, [showError]);

  const showSaveSuccess = useCallback((message: string = 'Changes saved successfully.') => {
    showSuccess('Success', message);
  }, [showSuccess]);

  const showDeleteSuccess = useCallback((message: string = 'Item deleted successfully.') => {
    showSuccess('Deleted', message);
  }, [showSuccess]);

  const showLoadingInfo = useCallback((message: string) => {
    showInfo('Loading', message, 0); // No auto-hide for loading messages
  }, [showInfo]);

  const showFormError = useCallback((message: string) => {
    showError('Form Error', message);
  }, [showError]);

  const showFormSuccess = useCallback((message: string) => {
    showSuccess('Form Submitted', message);
  }, [showSuccess]);

  return {
    // Basic feedback methods
    showError,
    showWarning,
    showInfo,
    showSuccess,
    showFeedback,
    
    // Convenience methods
    showValidationError,
    showNetworkError,
    showSaveSuccess,
    showDeleteSuccess,
    showLoadingInfo,
    showFormError,
    showFormSuccess,
    
    // Management methods
    hideFeedback,
    clearAllFeedback,
  };
};

export default useFeedback;
