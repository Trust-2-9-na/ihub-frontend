import React from 'react';
import { Notification } from '../../../types/notification';

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead?: (notification: Notification) => void;
  onMarkAsUnread?: (notification: Notification) => void;
  onArchive?: (notification: Notification) => void;
  onDelete?: (notification: Notification) => void;
  onAction?: (notification: Notification) => void;
  variant?: 'default' | 'compact' | 'detailed';
}

export function NotificationCard({
  notification,
  onMarkAsRead,
  onMarkAsUnread,
  onArchive,
  onDelete,
  onAction,
  variant = 'default'
}: NotificationCardProps) {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);
    
    if (diffInMinutes < 1) {
      return 'now';
    } else if (diffInMinutes < 60) {
      return `${Math.floor(diffInMinutes)}m ago`;
    } else if (diffInMinutes < 1440) { // 24 hours
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const getIcon = (type: string) => {
    const iconClass = "w-6 h-6";
    switch (type) {
      case 'success':
        return (
          <svg className={`${iconClass} text-green-500`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'error':
        return (
          <svg className={`${iconClass} text-red-500`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      case 'warning':
        return (
          <svg className={`${iconClass} text-yellow-500`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.725-1.36 3.49 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'info':
        return (
          <svg className={`${iconClass} text-blue-500`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className={`${iconClass} text-gray-500`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  const handleClick = () => {
    if (notification.actionUrl) {
      onAction?.(notification);
    }
    if (!notification.isRead) {
      onMarkAsRead?.(notification);
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'compact':
        return 'p-3';
      case 'detailed':
        return 'p-6';
      default:
        return 'p-4';
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`bg-white border rounded-lg shadow-sm transition-all duration-200 cursor-pointer ${
        notification.isRead 
          ? 'border-gray-200 hover:border-gray-300' 
          : 'border-blue-200 bg-blue-50 hover:bg-blue-100'
      } ${getVariantClasses()}`}
    >
      <div className="flex items-start space-x-3">
        {/* Icon */}
        <div className="flex-shrink-0">
          {getIcon(notification.type)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className={`font-semibold text-gray-900 ${
                variant === 'compact' ? 'text-sm' : 'text-base'
              }`}>
                {notification.title}
              </h4>
              <p className={`text-gray-600 mt-1 ${
                variant === 'compact' ? 'text-xs' : 'text-sm'
              }`}>
                {notification.message}
              </p>
              
              {/* Additional details for detailed variant */}
              {variant === 'detailed' && notification.metadata && (
                <div className="mt-2 text-xs text-gray-500">
                  {Object.entries(notification.metadata).map(([key, value]) => (
                    <div key={key} className="flex">
                      <span className="font-medium capitalize">{key}:</span>
                      <span className="ml-1">{String(value)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Time and Status */}
            <div className="flex flex-col items-end space-y-1">
              <span className={`text-gray-500 ${
                variant === 'compact' ? 'text-xs' : 'text-sm'
              }`}>
                {formatTime(notification.timestamp)}
              </span>
              {!notification.isRead && (
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2 mt-3">
            {!notification.isRead && onMarkAsRead && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead(notification);
                }}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Mark as read
              </button>
            )}
            {notification.isRead && onMarkAsUnread && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsUnread(notification);
                }}
                className="text-xs text-gray-600 hover:text-gray-800 font-medium"
              >
                Mark as unread
              </button>
            )}
            {onArchive && (
              <>
                <span className="text-gray-300">•</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onArchive(notification);
                  }}
                  className="text-xs text-gray-600 hover:text-gray-800 font-medium"
                >
                  Archive
                </button>
              </>
            )}
            {onDelete && (
              <>
                <span className="text-gray-300">•</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(notification);
                  }}
                  className="text-xs text-red-600 hover:text-red-800 font-medium"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
