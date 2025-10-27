import { apiClient, ApiResponse } from './apiClient';

/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                         SUPERVISOR USER API                                  *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/





/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                           MENTOR USER API                                    *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/



/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              ***************** 
***************                            STUDENT USER API                                  *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

// Weekly Report Types
export interface CreateWeeklyReportRequest {
  cohort_id: number;
  team_id: number;
  week_start: string;
  week_end: string;
  work_done: string;
  planned_work: string;
  next_week: string;
  challenges: string;
  progress_item_ids: number[];
  document_url?: string;
}

export interface WeeklyReportResponse {
  report_id: number;
  cohort_id: number;
  team_id: number;
  week_start: string;
  week_end: string;
  work_done: string;
  planned_work: string;
  next_week: string;
  challenges: string;
  progress_item_ids: number[];
  document_url?: string;
  created_at: string;
  submitted_by: number;
}

export interface UpdateWeeklyReportRequest {
  work_done?: string;
  planned_work?: string;
  next_week?: string;
  challenges?: string;
  progress_item_ids?: number[];
  comment?: string;
  document_url?: string;
}

export interface BulkWeeklyReportActionRequest {
  report_ids: number[];
  action: 'delete' | 'archive' | 'unarchive';
}

export interface WeeklyReportApiResponse<T = any> extends ApiResponse<T> {
  data?: T;
}

// Student Weekly Report API
export const studentWeeklyReportApi = {
  /**
   * GET /api/student/weekly/reports - Get all weekly reports
   * @returns Promise with the list of weekly reports
   */
  async getWeeklyReports(): Promise<WeeklyReportApiResponse<WeeklyReportResponse[]>> {
    try {
      console.log('🔍 Fetching weekly reports');
      
      const response = await apiClient.get<any>('/api/student/weekly/reports');
      
      console.log('📥 Get weekly reports API response:', response);
      
      if (response.success && response.data) {
        console.log('📥 Raw response.data:', response.data);
        console.log('📥 Raw response.data type:', typeof response.data);
        console.log('📥 Raw response.data is array?:', Array.isArray(response.data));
        console.log('📥 Raw response.data.data exists?:', !!(response.data as any).data);
        console.log('📥 Raw response.data.data is array?:', Array.isArray((response.data as any).data));
        
        // Handle different possible response structures
        let reports: WeeklyReportResponse[] = [];
        
        // Debug: Show the actual structure
        console.log('🔍 Checking response.data structure:');
        console.log('  - Is array?', Array.isArray(response.data));
        console.log('  - Has .data property?', !!(response.data as any).data);
        console.log('  - Has .reports property?', !!(response.data as any).reports);
        
        if (Array.isArray(response.data)) {
          console.log('✅ Data is array, extracting directly');
          reports = response.data;
        } else if ((response.data as any).data) {
          // Check if data.data exists (object with limit, page, total)
          const nestedData = (response.data as any).data;
          console.log('📦 Nested data structure:', nestedData);
          console.log('📦 Nested data type:', typeof nestedData);
          console.log('📦 Nested data is array?', Array.isArray(nestedData));
          console.log('📦 Nested data has .data?', !!(nestedData as any).data);
          console.log('📦 Nested data has .reports?', !!(nestedData as any).reports);
          
          if (Array.isArray(nestedData)) {
            console.log('✅ Data.data is array, extracting from data.data');
            reports = nestedData;
          } else if ((nestedData as any).data && Array.isArray((nestedData as any).data)) {
            console.log('✅ Data.data.data is array, extracting from data.data.data');
            reports = (nestedData as any).data;
          } else if ((nestedData as any).reports && Array.isArray((nestedData as any).reports)) {
            console.log('✅ Data.data.reports is array, extracting from data.data.reports');
            reports = (nestedData as any).reports;
          } else {
            console.warn('⚠️ Found data.data but it is not an array and contains no data/reports array');
            console.warn('⚠️ response.data.data structure:', nestedData);
          }
        } else if ((response.data as any).reports && Array.isArray((response.data as any).reports)) {
          console.log('✅ Data has reports array, extracting from reports');
          reports = (response.data as any).reports;
        } else {
          console.warn('⚠️ Unexpected response structure:', response.data);
          // Try all possible paths
          const possibleData = (response.data as any).data || (response.data as any).reports || response.data;
          if (Array.isArray(possibleData)) {
            console.warn('⚠️ Found array in fallback path, using it');
            reports = possibleData;
          } else {
            console.warn('⚠️ No valid array found anywhere');
            reports = [];
          }
        }
        
        console.log('📊 Extracted reports:', reports);
        console.log('📊 Number of reports:', reports.length);
        
        return {
          success: true,
          data: reports,
          message: response.message || 'Weekly reports retrieved successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to retrieve weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error fetching weekly reports:', error);
      
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to retrieve weekly reports',
        status: 500
      };
    }
  },

  /**
   * POST /api/student/weekly/reports - Create a new weekly report
   * @param reportData - The weekly report data to submit
   * @returns Promise with the created report
   */
  async createWeeklyReport(reportData: CreateWeeklyReportRequest): Promise<WeeklyReportApiResponse<WeeklyReportResponse>> {
    try {
      console.log('🚀 Creating weekly report with data:', reportData);
      
      const response = await apiClient.post<WeeklyReportResponse>('/api/student/weekly/reports', reportData);
      
      console.log('📥 Create weekly report API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.message || 'Weekly report created successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to create weekly report',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error creating weekly report:', error);
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create weekly report',
        status: 500
      };
    }
  },

  /**
   * PUT /api/student/weekly/reports/{reportId} - Update an existing weekly report
   * @param reportId - The ID of the report to update
   * @param updateData - The data to update
   * @returns Promise with the updated report
   */
  async updateWeeklyReport(reportId: string, updateData: UpdateWeeklyReportRequest): Promise<WeeklyReportApiResponse<WeeklyReportResponse>> {
    try {
      console.log('🔄 Updating weekly report with ID:', reportId, 'data:', updateData);
      
      const response = await apiClient.put<WeeklyReportResponse>(`/api/student/weekly/reports/${reportId}`, updateData);
      
      console.log('📥 Update weekly report API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.message || 'Weekly report updated successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update weekly report',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error updating weekly report:', error);
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update weekly report',
        status: 500
      };
    }
  },

  /**
   * POST /api/student/weekly/reports - Delete weekly reports
   * @param reportIds - Array of report IDs to delete
   * @returns Promise with the response
   */
  async deleteWeeklyReports(reportIds: number[]): Promise<WeeklyReportApiResponse<any>> {
    try {
      console.log('🗑️ Deleting weekly reports with IDs:', reportIds);
      
      const requestBody: BulkWeeklyReportActionRequest = {
        report_ids: reportIds,
        action: 'delete'
      };
      
      const response = await apiClient.post<any>('/api/student/weekly/reports', requestBody);
      
      console.log('📥 Delete weekly reports API response:', response);
      
      if (response.success) {
        return {
          success: true,
          message: response.message || `${reportIds.length} weekly report(s) deleted successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to delete weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error deleting weekly reports:', error);
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete weekly reports',
        status: 500
      };
    }
  },

  /**
   * POST /api/student/weekly/reports - Archive weekly reports
   * @param reportIds - Array of report IDs to archive
   * @returns Promise with the response
   */
  async archiveWeeklyReports(reportIds: number[]): Promise<WeeklyReportApiResponse<any>> {
    try {
      console.log('📦 Archiving weekly reports with IDs:', reportIds);
      
      const requestBody: BulkWeeklyReportActionRequest = {
        report_ids: reportIds,
        action: 'archive'
      };
      
      const response = await apiClient.post<any>('/api/student/weekly/reports', requestBody);
      
      console.log('📥 Archive weekly reports API response:', response);
      
      if (response.success) {
        return {
          success: true,
          message: response.message || `${reportIds.length} weekly report(s) archived successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to archive weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error archiving weekly reports:', error);
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to archive weekly reports',
        status: 500
      };
    }
  },

  /**
   * POST /api/student/weekly/reports - Unarchive weekly reports
   * @param reportIds - Array of report IDs to unarchive
   * @returns Promise with the response
   */
  async unarchiveWeeklyReports(reportIds: number[]): Promise<WeeklyReportApiResponse<any>> {
    try {
      console.log('📋 Unarchiving weekly reports with IDs:', reportIds);
      
      const requestBody: BulkWeeklyReportActionRequest = {
        report_ids: reportIds,
        action: 'unarchive'
      };
      
      const response = await apiClient.post<any>('/api/student/weekly/reports', requestBody);
      
      console.log('📥 Unarchive weekly reports API response:', response);
      
      if (response.success) {
        return {
          success: true,
          message: response.message || `${reportIds.length} weekly report(s) unarchived successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to unarchive weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error unarchiving weekly reports:', error);
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to unarchive weekly reports',
        status: 500
      };
    }
  },
};

/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                         SUPERVISOR USER API                                  *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Supervisor Weekly Report API
export const supervisorWeeklyReportApi = {
  /**
   * GET /api/supervisor/weekly/reports - Get all weekly reports (supervisor view)
   * @returns Promise with the list of weekly reports
   */
  async getWeeklyReports(): Promise<WeeklyReportApiResponse<WeeklyReportResponse[]>> {
    try {
      console.log('🔍 Fetching weekly reports (supervisor view)');
      
      const response = await apiClient.get<any>('/api/supervisor/weekly/reports');
      
      console.log('📥 Get weekly reports API response:', response);
      
      if (response.success && response.data) {
        console.log('📥 Raw response.data:', response.data);
        console.log('📥 Raw response.data type:', typeof response.data);
        
        // Handle different possible response structures
        let reports: WeeklyReportResponse[] = [];
        
        if (Array.isArray(response.data)) {
          console.log('✅ Data is array, extracting directly');
          reports = response.data;
        } else if ((response.data as any).data) {
          // Check if data.data exists (object with limit, page, total)
          const nestedData = (response.data as any).data;
          console.log('📦 Nested data structure:', nestedData);
          
          if (Array.isArray(nestedData)) {
            console.log('✅ Data.data is array, extracting from data.data');
            reports = nestedData;
          } else if ((nestedData as any).data && Array.isArray((nestedData as any).data)) {
            console.log('✅ Data.data.data is array, extracting from data.data.data');
            reports = (nestedData as any).data;
          } else if ((nestedData as any).reports && Array.isArray((nestedData as any).reports)) {
            console.log('✅ Data.data.reports is array, extracting from data.data.reports');
            reports = (nestedData as any).reports;
          } else {
            console.warn('⚠️ Found data.data but it is not an array and contains no data/reports array');
          }
        } else if ((response.data as any).reports && Array.isArray((response.data as any).reports)) {
          console.log('✅ Data has reports array, extracting from reports');
          reports = (response.data as any).reports;
        } else {
          console.warn('⚠️ Unexpected response structure:', response.data);
          reports = [];
        }
        
        console.log('📊 Extracted reports:', reports);
        console.log('📊 Number of reports:', reports.length);
        
        return {
          success: true,
          data: reports,
          message: response.message || 'Weekly reports retrieved successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to retrieve weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error fetching weekly reports:', error);
      
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to retrieve weekly reports',
        status: 500
      };
    }
  },
};

/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                           MENTOR USER API                                    *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Mentor Weekly Report API
export const mentorWeeklyReportApi = {
  /**
   * GET /api/mentor/weekly/reports - Get all weekly reports (mentor view)
   * @returns Promise with the list of weekly reports
   */
  async getWeeklyReports(): Promise<WeeklyReportApiResponse<WeeklyReportResponse[]>> {
    try {
      console.log('🔍 Fetching weekly reports (mentor view)');
      
      const response = await apiClient.get<any>('/api/mentor/weekly/reports');
      
      console.log('📥 Get weekly reports API response:', response);
      
      if (response.success && response.data) {
        console.log('📥 Raw response.data:', response.data);
        console.log('📥 Raw response.data type:', typeof response.data);
        
        // Handle different possible response structures
        let reports: WeeklyReportResponse[] = [];
        
        if (Array.isArray(response.data)) {
          console.log('✅ Data is array, extracting directly');
          reports = response.data;
        } else if ((response.data as any).data) {
          // Check if data.data exists (object with limit, page, total)
          const nestedData = (response.data as any).data;
          console.log('📦 Nested data structure:', nestedData);
          
          if (Array.isArray(nestedData)) {
            console.log('✅ Data.data is array, extracting from data.data');
            reports = nestedData;
          } else if ((nestedData as any).data && Array.isArray((nestedData as any).data)) {
            console.log('✅ Data.data.data is array, extracting from data.data.data');
            reports = (nestedData as any).data;
          } else if ((nestedData as any).reports && Array.isArray((nestedData as any).reports)) {
            console.log('✅ Data.data.reports is array, extracting from data.data.reports');
            reports = (nestedData as any).reports;
          } else {
            console.warn('⚠️ Found data.data but it is not an array and contains no data/reports array');
          }
        } else if ((response.data as any).reports && Array.isArray((response.data as any).reports)) {
          console.log('✅ Data has reports array, extracting from reports');
          reports = (response.data as any).reports;
        } else {
          console.warn('⚠️ Unexpected response structure:', response.data);
          reports = [];
        }
        
        console.log('📊 Extracted reports:', reports);
        console.log('📊 Number of reports:', reports.length);
        
        return {
          success: true,
          data: reports,
          message: response.message || 'Weekly reports retrieved successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to retrieve weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error fetching weekly reports:', error);
      
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to retrieve weekly reports',
        status: 500
      };
    }
  },
};
