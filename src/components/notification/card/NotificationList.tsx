import React from 'react';
import { Notification } from '../../../types/notification';
import { NotificationCard } from './NotificationCard';

interface NotificationListProps {
  notifications: Notification[];
  loading?: boolean;
  onMarkAsRead?: (notification: Notification) => void;
  onMarkAsUnread?: (notification: Notification) => void;
  onArchive?: (notification: Notification) => void;
  onDelete?: (notification: Notification) => void;
  onAction?: (notification: Notification) => void;
  variant?: 'default' | 'compact' | 'detailed';
  emptyMessage?: string;
}

export function NotificationList({
  notifications,
  loading = false,
  onMarkAsRead,
  onMarkAsUnread,
  onArchive,
  onDelete,
  onAction,
  variant = 'default',
  emptyMessage = "No notifications"
}: NotificationListProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, index) => (
          <div key={index} className="animate-pulse">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-gray-200 rounded"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.828 7l2.586 2.586a2 2 0 002.828 0L12.828 7H4.828zM15 17H9l-5 5v-5h5l6-6v6z" />
        </svg>
        <h3 className="text-lg font-medium text-gray-900 mb-2">{emptyMessage}</h3>
        <p className="text-gray-600">You're all caught up!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          onMarkAsRead={onMarkAsRead}
          onMarkAsUnread={onMarkAsUnread}
          onArchive={onArchive}
          onDelete={onDelete}
          onAction={onAction}
          variant={variant}
        />
      ))}
    </div>
  );
}
