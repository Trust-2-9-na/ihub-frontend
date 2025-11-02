import { useState, useEffect, useCallback } from 'react';
import { notificationApi } from '../lib/api/notifications';
import { Notification, NotificationFilters, NotificationStats } from '../types/notification';

export function useNotifications(filters?: NotificationFilters) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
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
  }, [filters]);

  const loadStats = useCallback(async () => {
    try {
      const response = await notificationApi.getNotificationStats();
      
      if (response.success && response.data) {
        console.log('✅ Stats loaded successfully:', response.data);
        setStats(response.data);
      } else {
        console.error('❌ Failed to load stats:', response.message);
      }
    } catch (err) {
      console.error('❌ Error loading stats:', err);
    }
  }, []);

  const loadUnreadCount = useCallback(async () => {
    try {
      const response = await notificationApi.getUnreadCount();
      
      if (response.success && response.data) {
        console.log('✅ Unread count loaded successfully:', response.data.count);
        setUnreadCount(response.data.count);
      } else {
        console.error('❌ Failed to load unread count:', response.message);
      }
    } catch (err) {
      console.error('❌ Error loading unread count:', err);
    }
  }, []);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const response = await notificationApi.markAsRead(notificationId);
      
      if (response.success) {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notificationId 
              ? { ...n, status: 'read' as const, readAt: new Date().toISOString() }
              : n
          )
        );
        
        setUnreadCount(prev => Math.max(0, prev - 1));
        
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            unreadNotifications: Math.max(0, prev.unreadNotifications - 1),
            readNotifications: prev.readNotifications + 1
          } : null);
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
  }, [stats]);

  const markAsUnread = useCallback(async (notificationId: string) => {
    try {
      const response = await notificationApi.markAsUnread(notificationId);
      
      if (response.success) {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notificationId 
              ? { ...n, status: 'unread' as const, readAt: undefined }
              : n
          )
        );
        
        setUnreadCount(prev => prev + 1);
        
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            unreadNotifications: prev.unreadNotifications + 1,
            readNotifications: Math.max(0, prev.readNotifications - 1)
          } : null);
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error marking notification as unread:', error);
      return false;
    }
  }, [stats]);

  const archiveNotification = useCallback(async (notificationId: string) => {
    try {
      const response = await notificationApi.archiveNotification(notificationId);
      
      if (response.success) {
        const notification = notifications.find(n => n.id === notificationId);
        
        setNotifications(prev => 
          prev.map(n => 
            n.id === notificationId 
              ? { ...n, status: 'archived' as const, archivedAt: new Date().toISOString() }
              : n
          )
        );
        
        if (notification?.status === 'unread') {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
        
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            archivedNotifications: prev.archivedNotifications + 1,
            unreadNotifications: notification?.status === 'unread' ? Math.max(0, prev.unreadNotifications - 1) : prev.unreadNotifications,
            readNotifications: notification?.status === 'read' ? Math.max(0, prev.readNotifications - 1) : prev.readNotifications
          } : null);
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error archiving notification:', error);
      return false;
    }
  }, [notifications, stats]);

  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      const response = await notificationApi.deleteNotification(notificationId);
      
      if (response.success) {
        const notification = notifications.find(n => n.id === notificationId);
        
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        
        if (notification?.status === 'unread') {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
        
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            totalNotifications: Math.max(0, prev.totalNotifications - 1),
            unreadNotifications: notification?.status === 'unread' ? Math.max(0, prev.unreadNotifications - 1) : prev.unreadNotifications,
            readNotifications: notification?.status === 'read' ? Math.max(0, prev.readNotifications - 1) : prev.readNotifications,
            archivedNotifications: notification?.status === 'archived' ? Math.max(0, prev.archivedNotifications - 1) : prev.archivedNotifications
          } : null);
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting notification:', error);
      return false;
    }
  }, [notifications, stats]);

  const markAllAsRead = useCallback(async () => {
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
        
        setUnreadCount(0);
        
        if (stats) {
          setStats(prev => prev ? {
            ...prev,
            unreadNotifications: 0,
            readNotifications: prev.readNotifications + prev.unreadNotifications
          } : null);
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return false;
    }
  }, [stats]);

  const refreshNotifications = useCallback(() => {
    loadNotifications();
    loadStats();
    loadUnreadCount();
  }, [loadNotifications, loadStats, loadUnreadCount]);

  // Load data on mount and when filters change
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    loadStats();
    loadUnreadCount();
  }, [loadStats, loadUnreadCount]);

  return {
    notifications,
    stats,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAsUnread,
    archiveNotification,
    deleteNotification,
    markAllAsRead,
    refreshNotifications,
  };
}
