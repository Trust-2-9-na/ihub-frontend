import { AdminActivityLog } from '../../types/user';

// In-memory storage for demo purposes (in production, this would be a database)
let activityLogs: AdminActivityLog[] = [];

export const adminActivityLogger = {
  // Log an admin activity
  logActivity: (activity: Omit<AdminActivityLog, 'id' | 'timestamp'>): void => {
    const logEntry: AdminActivityLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      ...activity,
    };
    
    activityLogs.unshift(logEntry); // Add to beginning of array
    
    // Keep only last 1000 entries to prevent memory issues
    if (activityLogs.length > 1000) {
      activityLogs = activityLogs.slice(0, 1000);
    }
    
    console.log('🔍 Admin Activity Logged:', logEntry);
  },

  // Get activity logs for a specific admin
  getAdminLogs: (adminId: string, limit: number = 50): AdminActivityLog[] => {
    return activityLogs
      .filter(log => log.adminId === adminId)
      .slice(0, limit);
  },

  // Get all activity logs
  getAllLogs: (limit: number = 100): AdminActivityLog[] => {
    return activityLogs.slice(0, limit);
  },

  // Get logs by action type
  getLogsByAction: (action: string, limit: number = 50): AdminActivityLog[] => {
    return activityLogs
      .filter(log => log.action === action)
      .slice(0, limit);
  },

  // Get logs by resource
  getLogsByResource: (resource: string, limit: number = 50): AdminActivityLog[] => {
    return activityLogs
      .filter(log => log.resource === resource)
      .slice(0, limit);
  },

  // Clear all logs (for testing purposes)
  clearLogs: (): void => {
    activityLogs = [];
  },

  // Get log statistics
  getLogStats: () => {
    const totalLogs = activityLogs.length;
    const uniqueAdmins = new Set(activityLogs.map(log => log.adminId)).size;
    const actions = activityLogs.reduce((acc, log) => {
      acc[log.action] = (acc[log.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      totalLogs,
      uniqueAdmins,
      actions,
      lastActivity: activityLogs[0]?.timestamp || null,
    };
  },
};

// Helper functions for common activities
export const logAdminActivity = {
  // User management activities
  userCreated: (adminId: string, userId: string, userDetails: any) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'user_created',
      resource: 'users',
      resourceId: userId,
      details: { userDetails },
    });
  },

  userUpdated: (adminId: string, userId: string, changes: any) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'user_updated',
      resource: 'users',
      resourceId: userId,
      details: { changes },
    });
  },

  userDeleted: (adminId: string, userId: string, userDetails: any) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'user_deleted',
      resource: 'users',
      resourceId: userId,
      details: { userDetails },
    });
  },

  userStatusChanged: (adminId: string, userId: string, oldStatus: string, newStatus: string) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'user_status_changed',
      resource: 'users',
      resourceId: userId,
      details: { oldStatus, newStatus },
    });
  },

  // Admin management activities
  adminCreated: (adminId: string, newAdminId: string, adminDetails: any) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'admin_created',
      resource: 'admins',
      resourceId: newAdminId,
      details: { adminDetails },
    });
  },

  privilegesUpdated: (adminId: string, targetAdminId: string, privileges: any[]) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'privileges_updated',
      resource: 'admin_privileges',
      resourceId: targetAdminId,
      details: { privileges },
    });
  },

  // Cohort management activities
  cohortCreated: (adminId: string, cohortId: string, cohortDetails: any) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'cohort_created',
      resource: 'cohorts',
      resourceId: cohortId,
      details: { cohortDetails },
    });
  },

  cohortUpdated: (adminId: string, cohortId: string, changes: any) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'cohort_updated',
      resource: 'cohorts',
      resourceId: cohortId,
      details: { changes },
    });
  },

  // System activities
  systemSettingsUpdated: (adminId: string, settings: any) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'system_settings_updated',
      resource: 'system',
      details: { settings },
    });
  },

  submissionWindowCreated: (adminId: string, windowId: string, windowDetails: any) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'submission_window_created',
      resource: 'submission_windows',
      resourceId: windowId,
      details: { windowDetails },
    });
  },

  // Login activities
  adminLogin: (adminId: string, ipAddress?: string, userAgent?: string) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'admin_login',
      resource: 'auth',
      ipAddress,
      userAgent,
    });
  },

  adminLogout: (adminId: string, ipAddress?: string) => {
    adminActivityLogger.logActivity({
      adminId,
      action: 'admin_logout',
      resource: 'auth',
      ipAddress,
    });
  },
};
