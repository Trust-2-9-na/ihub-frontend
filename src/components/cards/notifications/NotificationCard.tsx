import React, { useState } from 'react';
import { Notification } from '../../types/notification';
import { Buttons } from '../../buttons/index';
import { getPriorityColor, getStatusColor } from '../../../theme';

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead?: (notification: Notification) => void;
  onMarkAsUnread?: (notification: Notification) => void;
  onArchive?: (notification: Notification) => void;
  onDelete?: (notification: Notification) => void;
  onAction?: (notification: Notification) => void;
  showActions?: boolean;
  compact?: boolean;
}

export default function NotificationCard({ 
  notification, 
  onMarkAsRead,
  onMarkAsUnread,
  onArchive,
  onDelete,
  onAction,
  showActions = true,
  compact = false
}: NotificationCardProps) {
  const [showActionsMenu, setShowActionsMenu] = useState(false);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);
    
    if (diffInMinutes < 1) {
      return 'now';
    } else if (diffInMinutes < 60) {
      return `${Math.floor(diffInMinutes)}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    }
  };

  const getTypeIcon = (type: string) => {
    const iconClasses = "w-5 h-5";
    
    switch (type) {
      case 'success':
        return (
          <svg className={`${iconClasses} text-green-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'error':
        return (
          <svg className={`${iconClasses} text-red-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'warning':
        return (
          <svg className={`${iconClasses} text-yellow-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case 'message':
        return (
          <svg className={`${iconClasses} text-blue-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        );
      case 'proposal':
        return (
          <svg className={`${iconClasses} text-purple-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'system':
        return (
          <svg className={`${iconClasses} text-gray-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      default:
        return (
          <svg className={`${iconClasses} text-blue-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const getPriorityColorClass = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-priority-urgent bg-priority-urgent-bg';
      case 'high':
        return 'border-l-priority-high bg-priority-high-bg';
      case 'medium':
        return 'border-l-priority-medium bg-priority-medium-bg';
      case 'low':
        return 'border-l-priority-low bg-priority-low-bg';
      default:
        return 'border-l-priority-medium bg-priority-medium-bg';
    }
  };

  const getStatusColorClass = (status: string) => {
    switch (status) {
      case 'unread':
        return 'bg-notification-unread-bg text-notification-unread';
      case 'read':
        return 'bg-notification-read-bg text-notification-read';
      case 'archived':
        return 'bg-notification-archived-bg text-notification-archived';
      default:
        return 'bg-notification-read-bg text-notification-read';
    }
  };

  const handleAction = () => {
    if (notification.isActionable && onAction) {
      onAction(notification);
    }
  };

  const isExpired = notification.expiresAt && new Date(notification.expiresAt) < new Date();

  return (
    <div 
      className={`relative border-l-4 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md ${
        compact ? 'p-3' : 'p-4'
      } ${getPriorityColorClass(notification.priority)} ${
        notification.status === 'unread' ? 'ring-2 ring-blue-200' : ''
      } ${isExpired ? 'opacity-60' : ''}`}
      onMouseEnter={() => setShowActionsMenu(true)}
      onMouseLeave={() => setShowActionsMenu(false)}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          {/* Icon */}
          <div className="flex-shrink-0 mt-0.5">
            {getTypeIcon(notification.type)}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h4 className={`font-medium text-gray-900 ${compact ? 'text-sm' : 'text-base'}`}>
                {notification.title}
              </h4>
              
              {/* Status Badge */}
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColorClass(notification.status)}`}>
                {notification.status}
              </span>
              
              {/* Priority Badge */}
              {notification.priority === 'urgent' && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  Urgent
                </span>
              )}
            </div>

            <p className={`text-gray-600 ${compact ? 'text-sm' : 'text-base'} line-clamp-2`}>
              {notification.message}
            </p>

            {/* Sender Info */}
            {notification.senderName && (
              <div className="flex items-center space-x-2 mt-2">
                {notification.senderAvatar && (
                  <img 
                    src={notification.senderAvatar} 
                    alt={notification.senderName}
                    className="w-4 h-4 rounded-full"
                  />
                )}
                <span className="text-xs text-gray-500">
                  from {notification.senderName}
                </span>
              </div>
            )}

            {/* Timestamp */}
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-500">
                {formatTime(notification.createdAt)}
              </span>
              
              {isExpired && (
                <span className="text-xs text-red-500 font-medium">
                  Expired
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions Menu */}
        {showActions && showActionsMenu && (
          <div className="flex-shrink-0 ml-2">
            <div className="relative">
              <Buttons onClick={() => setShowActionsMenu(!showActionsMenu)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </Buttons>
              
              <div className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                <div className="py-1">
                  {notification.status === 'unread' && onMarkAsRead && (
                    <Buttons onClick={() => onMarkAsRead(notification)}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Mark as read
                    </Buttons>
                  )}
                  
                  {notification.status === 'read' && onMarkAsUnread && (
                    <Buttons onClick={() => onMarkAsUnread(notification)}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      Mark as unread
                    </Buttons>
                  )}
                  
                  {notification.status !== 'archived' && onArchive && (
                    <Buttons onClick={() => onArchive(notification)}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8l4 4-4 4m6-4h6" />
                      </svg>
                      Archive
                    </Buttons>
                  )}
                  
                  {onDelete && (
                    <Buttons onClick={() => onDelete(notification)}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </Buttons>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Button */}
      {notification.isActionable && notification.actionText && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <Buttons variant="contained" color="add" onClick={handleAction}
            
          >
            {notification.actionText}
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Buttons>
        </div>
      )}
    </div>
  );
}
