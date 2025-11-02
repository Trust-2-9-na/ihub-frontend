import React, { useState, useEffect } from 'react';
import { Message } from '../../types/message';

import { Buttons } from '../buttons/index';
interface MessageNotificationProps {
  message: Message;
  onClose: () => void;
  onOpenConversation: (conversationId: string) => void;
}

export default function MessageNotification({ 
  message, 
  onClose, 
  onOpenConversation 
}: MessageNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show notification after a brief delay
    const showTimer = setTimeout(() => setIsVisible(true), 100);
    
    // Auto-hide after 5 seconds
    const hideTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Wait for animation to complete
    }, 5000);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [onClose]);

  const handleClick = () => {
    onOpenConversation(message.conversationId);
    onClose();
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getMessagePreview = () => {
    switch (message.type) {
      case 'image':
        return '📷 Image';
      case 'file':
        return '📎 File';
      case 'system':
        return message.content;
      default:
        return message.content.length > 50 
          ? `${message.content.substring(0, 50)}...` 
          : message.content;
    }
  };

  return (
    <div
      className={`fixed top-4 right-4 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 transform transition-all duration-300 ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
              {message.senderAvatar ? (
                <img 
                  src={message.senderAvatar} 
                  alt={message.senderName}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <span className="text-sm font-medium text-gray-600">
                  {message.senderName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900">
                {message.senderName}
              </h4>
              <p className="text-xs text-gray-500">
                {formatTime(message.timestamp)}
              </p>
            </div>
          </div>
          
          <Buttons onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Buttons>
        </div>

        {/* Message Content */}
        <div 
          className="cursor-pointer hover:bg-gray-50 rounded-lg p-2 -m-2 transition-colors"
          onClick={handleClick}
        >
          <p className="text-sm text-gray-700 line-clamp-2">
            {getMessagePreview()}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
          <Buttons variant="text" color="add" onClick={handleClick}
            
          >
            View Message
          </Buttons>
          
          <div className="flex items-center space-x-2">
            <Buttons onClick={onClose}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Dismiss
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}

// Notification Manager Component
interface NotificationManagerProps {
  children: React.ReactNode;
}

export function NotificationManager({ children }: NotificationManagerProps) {
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    message: Message;
  }>>([]);

  // Listen for new messages (this would be connected to WebSocket or polling)
  useEffect(() => {
    // This would be replaced with actual message listening logic
    const handleNewMessage = (message: Message) => {
      // Only show notification if not in the messages page
      if (window.location.pathname !== '/messages') {
        setNotifications(prev => [
          ...prev,
          { id: Date.now().toString(), message }
        ]);
      }
    };

    // Example: Listen for messages (replace with actual implementation)
    // messageSocket.on('newMessage', handleNewMessage);

    return () => {
      // Cleanup
      // messageSocket.off('newMessage', handleNewMessage);
    };
  }, []);

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const openConversation = (conversationId: string) => {
    // Navigate to messages page with conversation
    window.location.href = `/messages?conversation=${conversationId}`;
  };

  return (
    <>
      {children}
      
      {/* Render notifications */}
      {notifications.map((notification, index) => (
        <div
          key={notification.id}
          style={{ top: `${1 + index * 5}rem` }}
          className="fixed right-4 z-50"
        >
          <MessageNotification
            message={notification.message}
            onClose={() => removeNotification(notification.id)}
            onOpenConversation={openConversation}
          />
        </div>
      ))}
    </>
  );
}
