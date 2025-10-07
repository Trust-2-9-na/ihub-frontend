import { apiClient } from './apiClient';
import { 
  Notification, 
  NotificationPreferences,
  CreateNotificationRequest,
  NotificationFilters, 
  NotificationStats,
  NotificationApiResponse,
  BulkNotificationAction,
  NotificationTemplate
} from '../../types/notification';

// Helper function to transform backend notification data to frontend format
const transformNotificationData = (backendNotification: any): Notification => {
  console.log('🔄 Transforming individual notification:', backendNotification);
  
  const transformed = {
    id: backendNotification.notification_id?.toString() || backendNotification.id?.toString() || '',
    userId: backendNotification.user_id?.toString() || backendNotification.userId?.toString() || '',
    title: backendNotification.title || '',
    message: backendNotification.message || '',
    type: backendNotification.type || 'info',
    category: backendNotification.category || 'general',
    priority: backendNotification.priority || 'medium',
    status: backendNotification.status || 'unread',
    isActionable: backendNotification.is_actionable || backendNotification.isActionable || false,
    actionUrl: backendNotification.action_url || backendNotification.actionUrl,
    actionText: backendNotification.action_text || backendNotification.actionText,
    actionData: backendNotification.action_data || backendNotification.actionData,
    senderId: backendNotification.sender_id?.toString() || backendNotification.senderId?.toString(),
    senderName: backendNotification.sender_name || backendNotification.senderName,
    senderAvatar: backendNotification.sender_avatar || backendNotification.senderAvatar,
    relatedEntityId: backendNotification.related_entity_id?.toString() || backendNotification.relatedEntityId?.toString(),
    relatedEntityType: backendNotification.related_entity_type || backendNotification.relatedEntityType,
    metadata: backendNotification.metadata || {},
    createdAt: backendNotification.created_at || backendNotification.createdAt || '',
    readAt: backendNotification.read_at || backendNotification.readAt,
    archivedAt: backendNotification.archived_at || backendNotification.archivedAt,
    expiresAt: backendNotification.expires_at || backendNotification.expiresAt,
  };
  
  console.log('✨ Transformed notification:', transformed);
  return transformed;
};

// Helper function to transform backend response
const transformNotificationResponse = (response: any): NotificationApiResponse<Notification[]> => {
  console.log('🔄 Transforming notification response:', response);
  
  // Check if response.data has notifications (raw backend format)
  if (response.data && response.data.notifications) {
    console.log('📊 Found notifications in response.data.notifications:', response.data.notifications);
    
    const transformedNotifications = response.data.notifications.map(transformNotificationData);
    
    return {
      success: true,
      data: transformedNotifications,
      message: response.data.message || 'Notifications retrieved successfully',
      status: response.data.status_code || 200,
      pagination: response.data.pagination
    };
  } else if (response.data && response.data.data && response.data.data.notifications) {
    // API client wrapped the response, so backend data is nested
    console.log('📊 Found notifications in response.data.data.notifications:', response.data.data.notifications);
    
    const transformedNotifications = response.data.data.notifications.map(transformNotificationData);
    
    return {
      success: true,
      data: transformedNotifications,
      message: response.data.data.message || 'Notifications retrieved successfully',
      status: response.data.data.status_code || 200,
      pagination: response.data.data.pagination
    };
  } else {
    // Fallback for other formats
    return {
      success: response.success || false,
      data: [],
      message: response.message || response.status || 'Unknown response format',
      status: response.status || response.status_code || 500
    };
  }
};

// Notification APIs
export const notificationApi = {
  // GET /api/notifications - Get user notifications
  async getNotifications(filters?: NotificationFilters): Promise<NotificationApiResponse<Notification[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/notifications${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformNotificationResponse(response);
  },

  // GET /api/notifications/unread - Get unread notifications count
  async getUnreadCount(): Promise<NotificationApiResponse<{ count: number }>> {
    const response = await apiClient.get<any>('/api/notifications/unread');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: { count: response.data.count || response.data.unread_count || 0 },
        message: response.message || 'Unread count retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // POST /api/notifications - Create new notification
  async createNotification(data: CreateNotificationRequest): Promise<NotificationApiResponse<Notification>> {
    console.log('🚀 Creating notification with data:', data);
    
    try {
      const response = await apiClient.post<any>('/api/notifications', data);
      console.log('📥 Create notification response:', response);
      
      if (response.success && response.data) {
        const transformedNotification = transformNotificationData(response.data);
        console.log('✨ Transformed created notification:', transformedNotification);
        
        return {
          success: true,
          data: transformedNotification,
          message: response.data.message || 'Notification created successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to create notification',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error creating notification:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create notification',
        status: 500
      };
    }
  },

  // PUT /api/notifications/{id}/read - Mark notification as read
  async markAsRead(notificationId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>(`/api/notifications/${notificationId}/read`, {});
  },

  // PUT /api/notifications/{id}/unread - Mark notification as unread
  async markAsUnread(notificationId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>(`/api/notifications/${notificationId}/unread`, {});
  },

  // PUT /api/notifications/{id}/archive - Archive notification
  async archiveNotification(notificationId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>(`/api/notifications/${notificationId}/archive`, {});
  },

  // DELETE /api/notifications/{id} - Delete notification
  async deleteNotification(notificationId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.delete<void>(`/api/notifications/${notificationId}`);
  },

  // POST /api/notifications/bulk - Bulk actions on notifications
  async bulkAction(action: BulkNotificationAction): Promise<NotificationApiResponse<void>> {
    console.log('🚀 Performing bulk action:', action);
    
    try {
      const response = await apiClient.post<any>('/api/notifications/bulk', action);
      console.log('📥 Bulk action response:', response);
      
      return {
        success: response.success,
        message: response.message || 'Bulk action completed successfully',
        status: response.status || 200
      };
    } catch (error) {
      console.error('❌ Error performing bulk action:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to perform bulk action',
        status: 500
      };
    }
  },

  // PUT /api/notifications/mark-all-read - Mark all notifications as read
  async markAllAsRead(): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>('/api/notifications/mark-all-read', {});
  },

  // GET /api/notifications/stats - Get notification statistics
  async getNotificationStats(): Promise<NotificationApiResponse<NotificationStats>> {
    const response = await apiClient.get<any>('/api/notifications/stats');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'Statistics retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // GET /api/notifications/preferences - Get user notification preferences
  async getPreferences(): Promise<NotificationApiResponse<NotificationPreferences>> {
    const response = await apiClient.get<any>('/api/notifications/preferences');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'Preferences retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // PUT /api/notifications/preferences - Update user notification preferences
  async updatePreferences(preferences: Partial<NotificationPreferences>): Promise<NotificationApiResponse<NotificationPreferences>> {
    console.log('🚀 Updating notification preferences:', preferences);
    
    try {
      const response = await apiClient.put<any>('/api/notifications/preferences', preferences);
      console.log('📥 Update preferences response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || 'Preferences updated successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update preferences',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error updating preferences:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update preferences',
        status: 500
      };
    }
  },

  // GET /api/notifications/templates - Get notification templates (admin)
  async getTemplates(): Promise<NotificationApiResponse<NotificationTemplate[]>> {
    const response = await apiClient.get<any>('/api/notifications/templates');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data.templates || response.data,
        message: response.message || 'Templates retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // POST /api/notifications/templates - Create notification template (admin)
  async createTemplate(template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationApiResponse<NotificationTemplate>> {
    return apiClient.post<NotificationTemplate>('/api/notifications/templates', template);
  },

  // PUT /api/notifications/templates/{id} - Update notification template (admin)
  async updateTemplate(templateId: string, template: Partial<NotificationTemplate>): Promise<NotificationApiResponse<NotificationTemplate>> {
    return apiClient.put<NotificationTemplate>(`/api/notifications/templates/${templateId}`, template);
  },

  // DELETE /api/notifications/templates/{id} - Delete notification template (admin)
  async deleteTemplate(templateId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.delete<void>(`/api/notifications/templates/${templateId}`);
  },
};
