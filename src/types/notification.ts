export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'message' | 'proposal' | 'system';
  category: 'general' | 'proposal' | 'message' | 'system' | 'reminder';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'unread' | 'read' | 'archived';
  isActionable: boolean;
  actionUrl?: string;
  actionText?: string;
  actionData?: Record<string, any>;
  senderId?: string;
  senderName?: string;
  senderAvatar?: string;
  relatedEntityId?: string;
  relatedEntityType?: 'proposal' | 'message' | 'user' | 'window';
  metadata?: Record<string, any>;
  createdAt: string;
  readAt?: string;
  archivedAt?: string;
  expiresAt?: string;
}

export interface NotificationPreferences {
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  categories: {
    general: boolean;
    proposal: boolean;
    message: boolean;
    system: boolean;
    reminder: boolean;
  };
  frequency: 'immediate' | 'hourly' | 'daily' | 'weekly';
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string; // HH:MM format
    timezone: string;
  };
}

export interface CreateNotificationRequest {
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'message' | 'proposal' | 'system';
  category: 'general' | 'proposal' | 'message' | 'system' | 'reminder';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isActionable?: boolean;
  actionUrl?: string;
  actionText?: string;
  actionData?: Record<string, any>;
  senderId?: string;
  relatedEntityId?: string;
  relatedEntityType?: 'proposal' | 'message' | 'user' | 'window';
  metadata?: Record<string, any>;
  expiresAt?: string;
}

export interface NotificationFilters {
  status?: 'unread' | 'read' | 'archived';
  type?: 'info' | 'success' | 'warning' | 'error' | 'message' | 'proposal' | 'system';
  category?: 'general' | 'proposal' | 'message' | 'system' | 'reminder';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface NotificationStats {
  totalNotifications: number;
  unreadNotifications: number;
  readNotifications: number;
  archivedNotifications: number;
  byType: Record<string, number>;
  byCategory: Record<string, number>;
  byPriority: Record<string, number>;
}

export interface NotificationApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BulkNotificationAction {
  notificationIds: string[];
  action: 'mark_read' | 'mark_unread' | 'archive' | 'delete';
}

export interface NotificationTemplate {
  id: string;
  name: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'message' | 'proposal' | 'system';
  category: 'general' | 'proposal' | 'message' | 'system' | 'reminder';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  variables: string[]; // Template variables like {userName}, {proposalTitle}
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
