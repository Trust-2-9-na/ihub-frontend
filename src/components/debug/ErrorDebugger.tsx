import React, { useState } from 'react';
import { Button } from '../buttons/Button';

interface ErrorDebuggerProps {
  error: Error | string;
  context?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export const ErrorDebugger: React.FC<ErrorDebuggerProps> = ({
  error,
  context = 'Unknown context',
  onRetry,
  onDismiss
}) => {
  const [showDetails, setShowDetails] = useState(false);
  
  const errorMessage = typeof error === 'string' ? error : error.message;
  const errorStack = typeof error === 'string' ? null : error.stack;
  
  const isServerError = errorMessage.includes('Server error');
  const isAuthError = errorMessage.includes('Authentication error');
  const isPermissionError = errorMessage.includes('Permission denied');
  const isNetworkError = errorMessage.includes('Network error');
  
  const getErrorIcon = () => {
    if (isServerError) return '🔧';
    if (isAuthError) return '🔐';
    if (isPermissionError) return '🚫';
    if (isNetworkError) return '🌐';
    return '❌';
  };
  
  const getErrorColor = () => {
    if (isServerError) return 'text-orange-600';
    if (isAuthError) return 'text-blue-600';
    if (isPermissionError) return 'text-red-600';
    if (isNetworkError) return 'text-purple-600';
    return 'text-red-600';
  };
  
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <span className="text-2xl">{getErrorIcon()}</span>
        </div>
        <div className="ml-3 flex-1">
          <h3 className={`text-sm font-medium ${getErrorColor()}`}>
            Error in {context}
          </h3>
          <div className="mt-2 text-sm text-gray-700">
            <p className="whitespace-pre-line">{errorMessage}</p>
          </div>
          
          {showDetails && errorStack && (
            <div className="mt-3">
              <details className="text-xs text-gray-500">
                <summary className="cursor-pointer font-medium">Technical Details</summary>
                <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto">
                  {errorStack}
                </pre>
              </details>
            </div>
          )}
          
          <div className="mt-3 flex space-x-2">
            {onRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="text-xs"
              >
                🔄 Retry
              </Button>
            )}
            
            {errorStack && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
                className="text-xs"
              >
                {showDetails ? 'Hide' : 'Show'} Details
              </Button>
            )}
            
            {onDismiss && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDismiss}
                className="text-xs"
              >
                Dismiss
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorDebugger;

