import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import ProtectedRoute from '../../guards/ProtectedRoute';
import { notificationApi } from '../../lib/api/notifications';
import { Notification, NotificationFilters, NotificationStats } from '../../types/notification';
import { NotificationCard } from '../../components/notification';
import NotificationFiltersComponent from '../../sections/Filter/notifications/NotificationFilters';
import NotificationStatsComponent from '../../sections/Stats/notifications/NotificationStats';
import Toast from '../../components/common/Toast';

import { Buttons } from '../../components/buttons/index';
export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [filters, setFilters] = useState<NotificationFilters>({});
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);

  // Load notifications and stats on component mount
  useEffect(() => {
    loadNotifications();
    loadStats();
  }, []);

  // Reload notifications when filters change
  useEffect(() => {
    if (Object.keys(filters).length > 0) {
      loadNotifications();
    }
  }, [filters]);

  const loadNotifications = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Loading notifications with filters:', filters);
      const response = await notificationApi.getNotifications(filters);
      
      if (response.success && response.data) {
        console.log('✅ Notifications loaded successfully:', response.data);
        setNotifications(response.data);
      } else {
        console.error('❌ Failed to load notifications:', response.message);
        setError(response.message || 'Failed to load notifications');
      }
    } catch (err) {
      console.error('❌ Error loading notifications:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while loading notifications');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    setStatsLoading(true);
    
    try {
      console.log('🔄 Loading notification stats...');
      const response = await notificationApi.getNotificationStats();
      
      if (response.success && response.data) {
        console.log('✅ Stats loaded successfully:', response.data);
        setStats(response.data);
      } else {
        console.error('❌ Failed to load stats:', response.message);
      }
    } catch (err) {
      console.error('❌ Error loading stats:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleFiltersChange = (newFilters: NotificationFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const handleMarkAsRead = async (notification: Notification) => {
    try {
      const response = await notificationApi.markAsRead(notification.id);
      
      if (response.success) {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id 
              ? { ...n, status: 'read' as const, readAt: new Date().toISOString() }
              : n
          )
        );
        
        // Update stats
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            unreadNotifications: Math.max(0, prev.unreadNotifications - 1),
            readNotifications: prev.readNotifications + 1
          } : null);
        }
        
        setToast({ message: 'Notification marked as read', type: 'success' });
      } else {
        setToast({ message: 'Failed to mark notification as read', type: 'error' });
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      setToast({ message: 'Failed to mark notification as read', type: 'error' });
    }
  };

  const handleMarkAsUnread = async (notification: Notification) => {
    try {
      const response = await notificationApi.markAsUnread(notification.id);
      
      if (response.success) {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id 
              ? { ...n, status: 'unread' as const, readAt: undefined }
              : n
          )
        );
        
        // Update stats
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            unreadNotifications: prev.unreadNotifications + 1,
            readNotifications: Math.max(0, prev.readNotifications - 1)
          } : null);
        }
        
        setToast({ message: 'Notification marked as unread', type: 'success' });
      } else {
        // Backend doesn't support mark as unread, so show info message
        setToast({ 
          message: response.message || 'Mark as unread is not supported by the backend', 
          type: 'info' 
        });
      }
    } catch (error) {
      console.error('Error marking notification as unread:', error);
      setToast({ message: 'Mark as unread is not supported by the backend', type: 'info' });
    }
  };

  const handleArchive = async (notification: Notification) => {
    try {
      const response = await notificationApi.archiveNotification(notification.id);
      
      if (response.success) {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id 
              ? { ...n, status: 'archived' as const, archivedAt: new Date().toISOString() }
              : n
          )
        );
        
        // Update stats
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            archivedNotifications: prev.archivedNotifications + 1,
            unreadNotifications: notification.status === 'unread' ? Math.max(0, prev.unreadNotifications - 1) : prev.unreadNotifications,
            readNotifications: notification.status === 'read' ? Math.max(0, prev.readNotifications - 1) : prev.readNotifications
          } : null);
        }
        
        setToast({ message: 'Notification archived', type: 'success' });
      } else {
        // Backend doesn't support archive, so show info message
        setToast({ 
          message: response.message || 'Archive is not supported by the backend. You can delete notifications instead.', 
          type: 'info' 
        });
      }
    } catch (error) {
      console.error('Error archiving notification:', error);
      setToast({ 
        message: 'Archive is not supported by the backend. You can delete notifications instead.', 
        type: 'info' 
      });
    }
  };

  const handleDelete = async (notification: Notification) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      try {
        const response = await notificationApi.deleteNotification(notification.id);
        
        if (response.success) {
          setNotifications(prev => prev.filter(n => n.id !== notification.id));
          
          // Update stats
          if (stats) {
            setStats(prev => prev ? {
              ...prev,
              totalNotifications: Math.max(0, prev.totalNotifications - 1),
              unreadNotifications: notification.status === 'unread' ? Math.max(0, prev.unreadNotifications - 1) : prev.unreadNotifications,
              readNotifications: notification.status === 'read' ? Math.max(0, prev.readNotifications - 1) : prev.readNotifications,
              archivedNotifications: notification.status === 'archived' ? Math.max(0, prev.archivedNotifications - 1) : prev.archivedNotifications
            } : null);
          }
          
          setToast({ message: 'Notification deleted', type: 'success' });
        } else {
          setToast({ message: 'Failed to delete notification', type: 'error' });
        }
      } catch (error) {
        console.error('Error deleting notification:', error);
        setToast({ message: 'Failed to delete notification', type: 'error' });
      }
    }
  };

  const handleAction = (notification: Notification) => {
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }
    setToast({ message: 'Action completed', type: 'success' });
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await notificationApi.markAllAsRead();
      
      if (response.success) {
        setNotifications(prev => 
          prev.map(n => 
            n.status === 'unread' 
              ? { ...n, status: 'read' as const, readAt: new Date().toISOString() }
              : n
          )
        );
        
        // Update stats
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            unreadNotifications: 0,
            readNotifications: prev.readNotifications + prev.unreadNotifications
          } : null);
        }
        
        setToast({ message: 'All notifications marked as read', type: 'success' });
      } else {
        setToast({ message: 'Failed to mark all notifications as read', type: 'error' });
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      setToast({ message: 'Failed to mark all notifications as read', type: 'error' });
    }
  };

  const handleBulkAction = async (action: 'mark_read' | 'mark_unread' | 'archive' | 'delete') => {
    if (selectedNotifications.length === 0) {
      setToast({ message: 'Please select notifications first', type: 'error' });
      return;
    }

    try {
      const response = await notificationApi.bulkAction({
        notificationIds: selectedNotifications,
        action
      });
      
      if (response.success) {
        // Reload notifications to get updated data
        await loadNotifications();
        await loadStats();
        
        setSelectedNotifications([]);
        setToast({ message: `Bulk ${action.replace('_', ' ')} completed`, type: 'success' });
      } else {
        // Check if it's an unsupported action (501 status)
        if (response.status === 501) {
          setToast({ 
            message: response.message || `${action.replace('_', ' ')} is not supported by the backend`, 
            type: 'info' 
          });
        } else {
          setToast({ message: `Failed to perform bulk ${action.replace('_', ' ')}`, type: 'error' });
        }
      }
    } catch (error) {
      console.error(`Error performing bulk ${action}:`, error);
      setToast({ message: `Failed to perform bulk ${action.replace('_', ' ')}`, type: 'error' });
    }
  };

  const handleSelectNotification = (notificationId: string) => {
    setSelectedNotifications(prev => 
      prev.includes(notificationId) 
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  const handleSelectAll = () => {
    if (selectedNotifications.length === notifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(notifications.map(n => n.id));
    }
  };

  return (
    <ProtectedRoute allowedRoles={['student', 'supervisor', 'mentor']}>
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
                  <p className="mt-2 text-gray-600">
                    Manage your notifications and stay updated
                  </p>
                </div>
                
                <div className="flex items-center space-x-3">
                  {selectedNotifications.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        {selectedNotifications.length} selected
                      </span>
                      <div className="flex space-x-1">
                        <Buttons onClick={() => handleBulkAction('mark_read')}
                          className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                        >
                          Mark Read
                        </Buttons>
                        <Buttons onClick={() => handleBulkAction('archive')}
                          className="px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
                        >
                          Archive
                        </Buttons>
                        <Buttons onClick={() => handleBulkAction('delete')}
                          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                        >
                          Delete
                        </Buttons>
                      </div>
                    </div>
                  )}
                  
                  <Buttons variant="contained" color="add" onClick={handleMarkAllAsRead}
                    
                  >
                    Mark All Read
                  </Buttons>
                </div>
              </div>
            </div>

            {/* Stats */}
            {stats && <NotificationStatsComponent stats={stats} loading={statsLoading} />}

            {/* Filters */}
            <NotificationFiltersComponent
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClearFilters={handleClearFilters}
            />

            {/* Notifications List */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedNotifications.length === notifications.length && notifications.length > 0}
                      onChange={handleSelectAll}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <h3 className="text-lg font-medium text-gray-900">
                      Notifications ({notifications.length})
                    </h3>
                  </div>
                  
                  <Buttons variant="text" color="add" onClick={loadNotifications}
                    
                  >
                    Refresh
                  </Buttons>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, index) => (
                      <div key={index} className="animate-pulse">
                        <div className="border-l-4 border-gray-200 bg-gray-50 rounded-lg p-4">
                          <div className="flex items-start space-x-3">
                            <div className="w-5 h-5 bg-gray-200 rounded"></div>
                            <div className="flex-1">
                              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="text-center py-12">
                    <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.828 7l2.586 2.586a2 2 0 002.828 0L12.828 7H4.828zM15 17H9l-5 5v-5h5l6-6v6z" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications found</h3>
                    <p className="text-gray-500 mb-4">
                      {Object.keys(filters).length > 0 
                        ? 'Try adjusting your filters to see more notifications.'
                        : 'You\'re all caught up! New notifications will appear here.'
                      }
                    </p>
                    {Object.keys(filters).length > 0 && (
                      <Buttons variant="text" color="add" onClick={handleClearFilters}
                        
                      >
                        Clear filters
                      </Buttons>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications.map((notification) => (
                      <div key={notification.id} className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          checked={selectedNotifications.includes(notification.id)}
                          onChange={() => handleSelectNotification(notification.id)}
                          className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <div className="flex-1">
                          <NotificationCard
                            notification={notification}
                            onMarkAsRead={handleMarkAsRead}
                            onMarkAsUnread={handleMarkAsUnread}
                            onArchive={handleArchive}
                            onDelete={handleDelete}
                            onAction={handleAction}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Toast Notifications */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
