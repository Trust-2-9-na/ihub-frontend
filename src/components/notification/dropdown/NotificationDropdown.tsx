import React, { useState, useEffect, useRef } from 'react';
import { Notification } from '../../../types/notification';
import { NotificationItem } from './NotificationItem';
import { UnreadCount } from '../badge';
import { Buttons } from '../../buttons';

interface NotificationDropdownProps {
  notifications: Notification[];
  unreadCount: number;
  loading?: boolean;
  onMarkAsRead?: (notification: Notification) => void;
  onMarkAsUnread?: (notification: Notification) => void;
  onArchive?: (notification: Notification) => void;
  onDelete?: (notification: Notification) => void;
  onAction?: (notification: Notification) => void;
  onMarkAllAsRead?: () => void;
  onViewAll?: () => void;
}

export function NotificationDropdown({
  notifications,
  unreadCount,
  loading = false,
  onMarkAsRead,
  onMarkAsUnread,
  onArchive,
  onDelete,
  onAction,
  onMarkAllAsRead,
  onViewAll
}: NotificationDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const recentNotifications = notifications.slice(0, 5);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Notification Bell Button */}
      <Buttons 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-gray-400 hover:text-[#0c1e74] rounded-lg hover:bg-gray-100 transition-colors group"
        aria-label="Notifications"
      >
        <svg className="w-8 h-8 group-hover:text-[#0c1e74] transition-colors" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C9.239 2 7 4.239 7 7v3.586l-1.707 1.707A1 1 0 004 13v1a1 1 0 001 1h14a1 1 0 001-1v-1a1 1 0 00-.293-.707L17 10.586V7c0-2.761-2.239-5-5-5zm0 18c-1.105 0-2-.895-2-2h4c0 1.105-.895 2-2 2z" />
        </svg>
      </Buttons>
      
      {/* Unread Badge - positioned at top right of icon */}
      {unreadCount > 0 && (
        <span className="absolute top-[-4px] right-[8px] z-10">
          <UnreadCount count={unreadCount} size="sm" className="text-[9px] px-1 py-0 min-w-[1.125rem] h-2.5" />
        </span>
      )}

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && onMarkAllAsRead && (
                  <Buttons 
                    onClick={onMarkAllAsRead}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Mark all read
                  </Buttons>
                )}
                {onViewAll && (
                  <Buttons 
                    onClick={onViewAll}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    View all
                  </Buttons>
                )}
              </div>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="flex items-start space-x-3">
                      <div className="w-5 h-5 bg-gray-200 rounded"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C9.239 2 7 4.239 7 7v3.586l-1.707 1.707A1 1 0 004 13v1a1 1 0 001 1h14a1 1 0 001-1v-1a1 1 0 00-.293-.707L17 10.586V7c0-2.761-2.239-5-5-5zm0 18c-1.105 0-2-.895-2-2h4c0 1.105-.895 2-2 2z" />
                </svg>
                <h4 className="text-sm font-medium text-gray-900 mb-1">No notifications</h4>
                <p className="text-sm text-gray-500">You're all caught up!</p>
              </div>
            ) : (
              <div className="p-2">
                {recentNotifications.map((notification) => (
                  <div key={notification.id} className="mb-2">
                    <NotificationItem
                      notification={notification}
                      onMarkAsRead={onMarkAsRead}
                      onMarkAsUnread={onMarkAsUnread}
                      onArchive={onArchive}
                      onDelete={onDelete}
                      onAction={onAction}
                      compact={true}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {recentNotifications.length > 0 && onViewAll && (
            <div className="p-4 border-t border-gray-200">
              <Buttons 
                onClick={onViewAll}
                className="w-full text-center text-blue-600 hover:text-blue-800"
              >
                View all notifications
              </Buttons>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
