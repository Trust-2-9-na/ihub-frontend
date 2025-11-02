/************************************************************************************************************* 
   ************************************************************************************************************** 
   ***************                                                                              *****************
   ***************                              SYSTEM ADMIN API                                *****************
   ***************                                                                              *****************
   **************************************************************************************************************
   *************************************************************************************************************/

import { apiClient } from './apiClient';

// =====================================================
//                    TYPE DEFINITIONS
// =====================================================

export interface AuditLog {
  id: number;
  action: string;
  user_id: number;
  description: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

export interface AuditLogsResponse {
  message: string;
  data: {
    logs: AuditLog[];
  };
}

export interface GetAuditLogsResponse {
  success: boolean;
  message: string;
  data?: {
    logs: AuditLog[];
  };
  status?: number;
}

// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

const createGetAuditLogsErrorResponse = (error: unknown, defaultMessage: string): GetAuditLogsResponse => {
  console.error('❌ Get Audit Logs API Error:', error);
  
  return {
    success: false,
    message: error instanceof Error ? error.message : defaultMessage,
    data: {
      logs: []
    }
  };
};

// =====================================================
//                    SYSTEM ADMIN API
// =====================================================

/**
 * System Admin: Get audit logs
 * 
 * @returns Promise with audit logs data
 * 
 * Example:
 * ```typescript
 * const result = await adminActivityLogsApi.getAuditLogs();
 * if (result.success && result.data) {
 *   console.log('Audit logs:', result.data.logs);
 *   console.log('Total logs:', result.data.logs.length);
 * }
 * ```
 */
export const adminActivityLogsApi = {
  async getAuditLogs(): Promise<GetAuditLogsResponse> {
    try {
      console.log('📤 Fetching audit logs:', {
        url: '/api/admin/logs/audit'
      });
      
      const response = await apiClient.request('/api/admin/logs/audit', {
        method: 'GET',
        requireAuth: true,
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success && response.data) {
        // Backend response structure: { message: "...", data: { logs: [...] } }
        // The apiClient may wrap the response, so check for nested data structure
        const auditLogsData = response.data.data || response.data;
        
        // Extract logs array - handle both direct logs array and nested structure
        const logs = Array.isArray(auditLogsData?.logs) 
          ? auditLogsData.logs 
          : (Array.isArray(auditLogsData) ? auditLogsData : []);
        
        return {
          success: true,
          message: response.message || auditLogsData?.message || 'Audit logs retrieved successfully',
          data: {
            logs: logs
          },
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to fetch audit logs');
      }
    } catch (error: any) {
      console.error('Error fetching audit logs:', error.message);
      return createGetAuditLogsErrorResponse(error, 'Failed to fetch audit logs');
    }
  }
};