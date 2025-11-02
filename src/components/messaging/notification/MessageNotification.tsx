import React from 'react';
import { Message } from '../../../types/message';

interface MessageNotificationProps {
  message: Message;
  onMarkAsRead?: (messageId: string) => void;
  onReply?: (message: Message) => void;
  onDismiss?: (messageId: string) => void;
}

export function MessageNotification({
  message,
  onMarkAsRead,
  onReply,
  onDismiss
}: MessageNotificationProps) {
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

  const getMessagePreview = () => {
    if (message.type === 'image') {
      return '📷 Sent a photo';
    }
    if (message.type === 'file') {
      return '📎 Sent a file';
    }
    return message.content.length > 100 
      ? message.content.substring(0, 100) + '...' 
      : message.content;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start space-x-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
            {message.senderAvatar ? (
              <img 
                src={message.senderAvatar} 
                alt={message.senderName}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <span className="text-sm font-medium text-gray-600">
                {message.senderName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-medium text-gray-900 truncate">
              {message.senderName}
            </h4>
            <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
              {formatTime(message.timestamp)}
            </span>
          </div>
          
          <p className="text-sm text-gray-600 mb-2">
            {getMessagePreview()}
          </p>
          
          {/* Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onMarkAsRead?.(message.id)}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              Mark as read
            </button>
            <span className="text-gray-300">•</span>
            <button
              onClick={() => onReply?.(message)}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              Reply
            </button>
            <span className="text-gray-300">•</span>
            <button
              onClick={() => onDismiss?.(message.id)}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Dismiss
            </button>
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={() => onDismiss?.(message.id)}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
