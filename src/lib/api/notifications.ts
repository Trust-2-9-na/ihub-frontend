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

// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

// Helper function to transform backend notification data to frontend format
const transformNotificationData = (backendNotification: any): Notification => {
  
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
  
  // Check if response.data has notifications (raw backend format)
  if (response.data && response.data.notifications) {
    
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
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                              SYSTEM ADMIN API                                *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// System Admin Notification Management APIs
export const systemAdminNotificationApi = {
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

    
    try {
      const response = await apiClient.post<any>('/api/notifications', data);
      
      if (response.success && response.data) {
        const transformedNotification = transformNotificationData(response.data);
        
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
    
    try {
      const response = await apiClient.post<any>('/api/notifications/bulk', action);
      
      return {
        success: response.success,
        message: response.message || 'Bulk action completed successfully',
        status: response.status || 200
      };
    } catch (error) {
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

    
    try {
      const response = await apiClient.put<any>('/api/notifications/preferences', preferences);
     
      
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
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                           OPERATIONS ADMIN API                               *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Operations Admin Notification Management APIs
export const operationsAdminNotificationApi = {

  // GET /api/admin/notifications - Get all notifications (admin view)
  async getAllNotifications(filters?: NotificationFilters): Promise<NotificationApiResponse<Notification[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/admin/notifications${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformNotificationResponse(response);
  },






  // GET /api/admin/notifications/stats - Get system-wide notification statistics
  async getSystemNotificationStats(): Promise<NotificationApiResponse<NotificationStats>> {
    const response = await apiClient.get<any>('/api/admin/notifications/stats');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'System notification statistics retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },






  // POST /api/admin/notifications/broadcast - Send broadcast notification to all users
  async sendBroadcastNotification(data: CreateNotificationRequest): Promise<NotificationApiResponse<Notification>> {
    try {
      const response = await apiClient.post<any>('/api/admin/notifications/broadcast', data);
      
      if (response.success && response.data) {
        const transformedNotification = transformNotificationData(response.data);
        
        return {
          success: true,
          data: transformedNotification,
          message: response.data.message || 'Broadcast notification sent successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to send broadcast notification',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send broadcast notification',
        status: 500
      };
    }
  },






  // DELETE /api/admin/notifications/{id} - Delete any notification (admin override)
  async deleteAnyNotification(notificationId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.delete<void>(`/api/admin/notifications/${notificationId}`);
  },






  // PUT /api/admin/notifications/{id} - Update any notification (admin override)
  async updateAnyNotification(notificationId: string, data: Partial<Notification>): Promise<NotificationApiResponse<Notification>> {
    const response = await apiClient.put<any>(`/api/admin/notifications/${notificationId}`, data);
    
    if (response.success && response.data) {
      return {
        success: true,
        data: transformNotificationData(response.data),
        message: response.message || 'Notification updated successfully',
        status: response.status
      };
    }
    
    return response;
  },


};

















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                                STUDENT API                                   *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Student Notification Management APIs
export const studentNotificationApi = {

  // GET /api/student/notifications - Get student notifications
  async getStudentNotifications(filters?: NotificationFilters): Promise<NotificationApiResponse<Notification[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/student/notifications${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformNotificationResponse(response);
  },





  // GET /api/student/notifications/unread - Get student unread notifications count
  async getStudentUnreadCount(): Promise<NotificationApiResponse<{ count: number }>> {
    const response = await apiClient.get<any>('/api/student/notifications/unread');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: { count: response.data.count || response.data.unread_count || 0 },
        message: response.message || 'Student unread count retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // PUT /api/student/notifications/{id}/read - Mark student notification as read
  async markStudentNotificationAsRead(notificationId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>(`/api/student/notifications/${notificationId}/read`, {});
  },





  // PUT /api/student/notifications/mark-all-read - Mark all student notifications as read
  async markAllStudentNotificationsAsRead(): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>('/api/student/notifications/mark-all-read', {});
  },





  // GET /api/student/notifications/preferences - Get student notification preferences
  async getStudentPreferences(): Promise<NotificationApiResponse<NotificationPreferences>> {
    const response = await apiClient.get<any>('/api/student/notifications/preferences');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'Student preferences retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // PUT /api/student/notifications/preferences - Update student notification preferences
  async updateStudentPreferences(preferences: Partial<NotificationPreferences>): Promise<NotificationApiResponse<NotificationPreferences>> {
    try {
      const response = await apiClient.put<any>('/api/student/notifications/preferences', preferences);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || 'Student preferences updated successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update student preferences',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update student preferences',
        status: 500
      };
    }
  },

};
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                                 MENTOR API                                   *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Mentor Notification Management APIs
export const mentorNotificationApi = {

  // GET /api/mentor/notifications - Get mentor notifications
  async getMentorNotifications(filters?: NotificationFilters): Promise<NotificationApiResponse<Notification[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/mentor/notifications${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformNotificationResponse(response);
  },





  // GET /api/mentor/notifications/unread - Get mentor unread notifications count
  async getMentorUnreadCount(): Promise<NotificationApiResponse<{ count: number }>> {
    const response = await apiClient.get<any>('/api/mentor/notifications/unread');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: { count: response.data.count || response.data.unread_count || 0 },
        message: response.message || 'Mentor unread count retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // PUT /api/mentor/notifications/{id}/read - Mark mentor notification as read
  async markMentorNotificationAsRead(notificationId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>(`/api/mentor/notifications/${notificationId}/read`, {});
  },





  // PUT /api/mentor/notifications/mark-all-read - Mark all mentor notifications as read
  async markAllMentorNotificationsAsRead(): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>('/api/mentor/notifications/mark-all-read', {});
  },





  // GET /api/mentor/notifications/preferences - Get mentor notification preferences
  async getMentorPreferences(): Promise<NotificationApiResponse<NotificationPreferences>> {
    const response = await apiClient.get<any>('/api/mentor/notifications/preferences');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'Mentor preferences retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // PUT /api/mentor/notifications/preferences - Update mentor notification preferences
  async updateMentorPreferences(preferences: Partial<NotificationPreferences>): Promise<NotificationApiResponse<NotificationPreferences>> {
    try {
      const response = await apiClient.put<any>('/api/mentor/notifications/preferences', preferences);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || 'Mentor preferences updated successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update mentor preferences',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update mentor preferences',
        status: 500
      };
    }
  },


};
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                                SUPERVISOR API                                *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Supervisor Notification Management APIs
export const supervisorNotificationApi = {

  // GET /api/supervisor/notifications - Get supervisor notifications
  async getSupervisorNotifications(filters?: NotificationFilters): Promise<NotificationApiResponse<Notification[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/supervisor/notifications${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformNotificationResponse(response);
  },





  // GET /api/supervisor/notifications/unread - Get supervisor unread notifications count
  async getSupervisorUnreadCount(): Promise<NotificationApiResponse<{ count: number }>> {
    const response = await apiClient.get<any>('/api/supervisor/notifications/unread');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: { count: response.data.count || response.data.unread_count || 0 },
        message: response.message || 'Supervisor unread count retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },



  

  // PUT /api/supervisor/notifications/{id}/read - Mark supervisor notification as read
  async markSupervisorNotificationAsRead(notificationId: string): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>(`/api/supervisor/notifications/${notificationId}/read`, {});
  },





  // PUT /api/supervisor/notifications/mark-all-read - Mark all supervisor notifications as read
  async markAllSupervisorNotificationsAsRead(): Promise<NotificationApiResponse<void>> {
    return apiClient.put<void>('/api/supervisor/notifications/mark-all-read', {});
  },




  // GET /api/supervisor/notifications/preferences - Get supervisor notification preferences
  async getSupervisorPreferences(): Promise<NotificationApiResponse<NotificationPreferences>> {
    const response = await apiClient.get<any>('/api/supervisor/notifications/preferences');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'Supervisor preferences retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // PUT /api/supervisor/notifications/preferences - Update supervisor notification preferences
  async updateSupervisorPreferences(preferences: Partial<NotificationPreferences>): Promise<NotificationApiResponse<NotificationPreferences>> {
    try {
      const response = await apiClient.put<any>('/api/supervisor/notifications/preferences', preferences);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || 'Supervisor preferences updated successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update supervisor preferences',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update supervisor preferences',
        status: 500
      };
    }
  },


};








// =====================================================
//                    LEGACY EXPORTS
// =====================================================
// For backward compatibility, if other parts of the application still expect these names
export const notificationApi = systemAdminNotificationApi;
