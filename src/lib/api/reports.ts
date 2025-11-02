import { apiClient, ApiResponse } from './apiClient';
import { tokenStorage } from '../utils/tokenStorage';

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
  team_id?: number; // Optional for team reports
  week_start: string;
  week_end: string;
  work_done: string;
  planned_work: string;
  next_week: string;
  challenges: string;
  progress_item_ids?: number[]; // Optional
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

export interface SupervisorReviewWeeklyReportRequest {
  action: 'approve' | 'sendback';
  comment?: string;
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
   * PUT /api/student/weekly/reports?id={id} - Update an existing weekly report
   * @param reportId - The ID of the report to update (passed as query parameter)
   * @param updateData - The data to update
   * @param file - Optional file upload (PDF or CSV)
   * @returns Promise with the updated report
   */
  async updateWeeklyReport(
    reportId: string | number, 
    updateData: UpdateWeeklyReportRequest,
    file?: File
  ): Promise<WeeklyReportApiResponse<WeeklyReportResponse>> {
    try {
      console.log('🔄 Updating weekly report with ID:', reportId, 'data:', updateData);
      
      let response: ApiResponse<any>;
      let jsonData: any = null; // Make jsonData available outside the if block
      
      if (file) {
        // Use multipart/form-data for file upload
        const formData = new FormData();
        const dataObj: any = {};
        if (updateData.work_done !== undefined) dataObj.work_done = updateData.work_done;
        if (updateData.planned_work !== undefined) dataObj.planned_work = updateData.planned_work;
        if (updateData.next_week !== undefined) dataObj.next_week = updateData.next_week;
        if (updateData.challenges !== undefined) dataObj.challenges = updateData.challenges;
        if (updateData.progress_item_ids !== undefined) dataObj.progress_item_ids = updateData.progress_item_ids;
        if (updateData.comment !== undefined) dataObj.comment = updateData.comment;
        if (updateData.document_url !== undefined) dataObj.document_url = updateData.document_url;
        
        formData.append('data', JSON.stringify(dataObj));
        formData.append('document', file);
        
        // For FormData, we need to use fetch directly
        const tokenData = tokenStorage.getTokenData();
        const token = tokenData?.token;
        const fullUrl = `/api/student/weekly/reports?id=${reportId}`;
        const headers: Record<string, string> = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const fetchResponse = await fetch(fullUrl, {
          method: 'PUT',
          headers,
          body: formData,
          credentials: 'include',
        });
        
        try {
          const text = await fetchResponse.text();
          // Check if text is empty or whitespace only
          if (!text || !text.trim()) {
            console.warn('⚠️ Empty response body');
            jsonData = {};
          } else {
            // Validate JSON before parsing
            const trimmedText = text.trim();
            if (trimmedText.startsWith('{') || trimmedText.startsWith('[')) {
              jsonData = JSON.parse(trimmedText);
            } else {
              console.warn('⚠️ Response is not valid JSON:', trimmedText.substring(0, 100));
              jsonData = {};
            }
          }
        } catch (parseError) {
          console.error('❌ Failed to parse response as JSON:', parseError);
          if (!fetchResponse.ok) {
            throw new Error(`Failed to update weekly report: ${fetchResponse.status} ${fetchResponse.statusText}`);
          }
          jsonData = {};
        }
        
        // Backend returns: { status_code, status, data: {...} }
        // Extract the actual data from the backend response structure
        let responseData = jsonData.data;
        if (jsonData.data && typeof jsonData.data === 'object' && 'data' in jsonData.data) {
          // Backend wrapped structure: { status_code, status, data: { data: {...} } }
          responseData = jsonData.data.data || jsonData.data;
        }
        
        response = {
          success: fetchResponse.ok,
          data: responseData,
          message: jsonData.status || jsonData.message || (fetchResponse.ok ? 'Weekly report updated successfully' : 'Failed to update weekly report'),
          status: fetchResponse.status
        };
        
        // Handle "Failed to fetch updated report" - treat as partial success if we have warning
        if (!fetchResponse.ok) {
          const errorMessage = jsonData.status || jsonData.message || `Failed to update weekly report: ${fetchResponse.status} ${fetchResponse.statusText}`;
          
          // If this is the "Failed to fetch updated report" error but we have data, treat as partial success
          if (errorMessage.toLowerCase().includes('failed to fetch updated report') && responseData) {
            const warning = jsonData.warning || 'Report was updated but could not be reloaded. Please refresh to see complete data.';
            console.warn('⚠️ Partial success - report updated but reload failed:', warning);
            return {
              success: true,
              data: responseData,
              message: `Weekly report updated successfully. ${warning}`,
              status: 200
            };
          }
          
          console.error('❌ Update weekly report failed:', errorMessage, jsonData);
          throw new Error(errorMessage);
        }
        
        // Check for warning even on success - warning is in jsonData.data.warning
        if (fetchResponse.ok && (jsonData.data?.warning || jsonData.warning)) {
          const warning = jsonData.data?.warning || jsonData.warning;
          const warningMessage = `${response.message || 'Weekly report updated successfully'}. ${warning}`;
          return {
            success: true,
            data: responseData,
            message: warningMessage,
            status: response.status || 200
          };
        }
      } else {
        // Use JSON for regular updates
        try {
          const responseData = await apiClient.put<WeeklyReportResponse>(
            `/api/student/weekly/reports?id=${reportId}`, 
            updateData
          );
          response = responseData;
          
          // Check if the API call failed
          if (!response.success) {
            const errorMessage = response.message || 'Failed to update weekly report';
            console.error('❌ Update weekly report failed (JSON path):', errorMessage, response);
            throw new Error(errorMessage);
          }
        } catch (error) {
          // If apiClient.put throws an error or returns failure, handle it
          if (error instanceof Error) {
            console.error('❌ Error in updateWeeklyReport (JSON path):', error.message);
            throw error;
          }
          // If it's not an Error instance, wrap it
          throw new Error(error instanceof Error ? error.message : 'Failed to update weekly report');
        }
      }
      
      console.log('📥 Update weekly report API response:', response);
      
      if (response.success && response.data) {
        // Backend returns: { status_code, status, data: {...} }
        // Extract the actual data from the backend response structure
        let reportData = response.data;
        
        // Check if response.data has the backend wrapped structure
        if (response.data && typeof response.data === 'object' && 'data' in response.data) {
          // Backend wrapped: { status_code, status, data: { data: {...} } }
          reportData = response.data.data || response.data;
        }
        
        // Check for warning in response.data or jsonData
        const warning = (response.data as any)?.warning || jsonData?.warning || (jsonData?.data as any)?.warning;
        let message = response.message || 'Weekly report updated successfully';
        if (warning) {
          message = `${message}. ${warning}`;
        }
        return {
          success: true,
          data: reportData,
          message: message,
          status: response.status || 200
        };
      }
      
      // This should not be reached if error handling above works correctly
      const errorMessage = response.message || 'Failed to update weekly report';
      console.error('❌ Update weekly report failed - unexpected path:', errorMessage, response);
      throw new Error(errorMessage);
      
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

  /**
   * GET /api/student/team/reports - Get team weekly reports
   * @returns Promise with the list of team weekly reports
   */
  async getTeamWeeklyReports(): Promise<WeeklyReportApiResponse<any[]>> {
    try {
      console.log('🔍 Fetching team weekly reports');
      
      const response = await apiClient.get<any>('/api/student/team/reports');
      
      console.log('📥 Get team weekly reports API response:', response);
      
      if (response.success && response.data) {
        let reports: any[] = [];
        
        console.log('📥 Raw response.data:', response.data);
        console.log('📥 response.data type:', typeof response.data);
        console.log('📥 response.data.data exists?:', !!(response.data as any).data);
        console.log('📥 response.data.data type:', typeof (response.data as any).data);
        console.log('📥 response.data.data is array?:', Array.isArray((response.data as any).data));
        
        // Handle nested data.data structure from backend
        if (Array.isArray(response.data)) {
          reports = response.data;
          console.log('✅ Found reports as direct array');
        } else if ((response.data as any).data) {
          // Check if data.data is an array
          const nestedData = (response.data as any).data;
          if (Array.isArray(nestedData)) {
            reports = nestedData;
            console.log('✅ Found reports at response.data.data (array)');
          } else if (nestedData && typeof nestedData === 'object' && Array.isArray(nestedData.data)) {
            // Handle triple nesting: data.data.data
            reports = nestedData.data;
            console.log('✅ Found reports at response.data.data.data (array)');
          } else if (Array.isArray(nestedData.reports)) {
            reports = nestedData.reports;
            console.log('✅ Found reports at response.data.data.reports (array)');
          } else {
            console.warn('⚠️ response.data.data exists but is not an array:', nestedData);
          }
        } else if ((response.data as any).reports && Array.isArray((response.data as any).reports)) {
          reports = (response.data as any).reports;
          console.log('✅ Found reports at response.data.reports (array)');
        } else {
          console.warn('⚠️ Unexpected response structure:', {
            dataKeys: Object.keys(response.data as any),
            hasData: !!(response.data as any).data,
            dataType: typeof (response.data as any).data
          });
        }
        
        console.log('📊 Extracted reports count:', reports.length);
        
        return {
          success: true,
          data: reports,
          message: response.message || 'Team weekly reports retrieved successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to retrieve team weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error fetching team weekly reports:', error);
      
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to retrieve team weekly reports',
        status: 500
      };
    }
  },

  /**
   * POST /api/student/team/reports - Create a new team weekly report
   * @param reportData - The team weekly report data to submit
   * @param file - Optional file upload (PDF or CSV)
   * @returns Promise with the created report
   */
  async createTeamWeeklyReport(
    reportData: CreateWeeklyReportRequest,
    file?: File
  ): Promise<WeeklyReportApiResponse<WeeklyReportResponse>> {
    try {
      console.log('🚀 Creating team weekly report with data:', reportData);
      
      let response: ApiResponse<any>;
      
      if (file) {
        // Use multipart/form-data for file upload
        const formData = new FormData();
        formData.append('cohort_id', String(reportData.cohort_id));
        if (reportData.team_id) {
          formData.append('team_id', String(reportData.team_id));
        }
        formData.append('week_start', reportData.week_start);
        formData.append('week_end', reportData.week_end);
        formData.append('work_done', reportData.work_done || '');
        formData.append('planned_work', reportData.planned_work || '');
        formData.append('next_week', reportData.next_week || '');
        formData.append('challenges', reportData.challenges || '');
        if (reportData.progress_item_ids && reportData.progress_item_ids.length > 0) {
          formData.append('progress_item_ids', reportData.progress_item_ids.join(','));
        }
        if (reportData.document_url) {
          formData.append('document_url', reportData.document_url);
        }
        formData.append('document', file);
        
        // For FormData, we need to use fetch directly
        const tokenData = tokenStorage.getTokenData();
        const token = tokenData?.token;
        const fullUrl = '/api/student/team/reports';
        const headers: Record<string, string> = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const fetchResponse = await fetch(fullUrl, {
          method: 'POST',
          headers,
          body: formData,
          credentials: 'include',
        });
        
        let jsonData;
        try {
          const text = await fetchResponse.text();
          if (!text || !text.trim()) {
            jsonData = {};
          } else {
            const trimmedText = text.trim();
            if (trimmedText.startsWith('{') || trimmedText.startsWith('[')) {
              jsonData = JSON.parse(trimmedText);
            } else {
              jsonData = {};
            }
          }
        } catch (parseError) {
          console.error('❌ Failed to parse response as JSON:', parseError);
          jsonData = {};
        }
        
        response = {
          success: fetchResponse.ok,
          data: jsonData.data || jsonData,
          message: jsonData.message || jsonData.status || 'Response received',
          status: fetchResponse.status
        };
      } else {
        // Use JSON
        const payload: any = {
          cohort_id: reportData.cohort_id,
          week_start: reportData.week_start,
          week_end: reportData.week_end,
          work_done: reportData.work_done || '',
          planned_work: reportData.planned_work || '',
          next_week: reportData.next_week || '',
          challenges: reportData.challenges || '',
        };
        
        if (reportData.team_id) {
          payload.team_id = reportData.team_id;
        }
        if (reportData.progress_item_ids && reportData.progress_item_ids.length > 0) {
          payload.progress_item_ids = reportData.progress_item_ids;
        }
        if (reportData.document_url) {
          payload.document_url = reportData.document_url;
        }
        
        response = await apiClient.post<WeeklyReportResponse>('/api/student/team/reports', payload);
      }
      
      console.log('📥 Create team weekly report API response:', response);
      
      if (response.success && response.data) {
        const data = (response.data as any).data || response.data;
        return {
          success: true,
          data: data,
          message: response.message || 'Team weekly report created successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to create team weekly report',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error creating team weekly report:', error);
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create team weekly report',
        status: 500
      };
    }
  },

  /**
   * PUT /api/student/team/reports - Update an existing team weekly report
   * @param reportId - The ID of the report to update
   * @param updateData - The data to update
   * @param file - Optional file upload (PDF or CSV)
   * @returns Promise with the updated report
   */
  async updateTeamWeeklyReport(
    reportId: string | number,
    updateData: UpdateWeeklyReportRequest,
    file?: File
  ): Promise<WeeklyReportApiResponse<WeeklyReportResponse>> {
    try {
      console.log('🔄 Updating team weekly report with ID:', reportId, 'data:', updateData);
      
      let response: ApiResponse<any>;
      
      if (file) {
        // Use multipart/form-data for file upload
        const formData = new FormData();
        const dataObj: any = {};
        if (updateData.work_done !== undefined) dataObj.work_done = updateData.work_done;
        if (updateData.planned_work !== undefined) dataObj.planned_work = updateData.planned_work;
        if (updateData.next_week !== undefined) dataObj.next_week = updateData.next_week;
        if (updateData.challenges !== undefined) dataObj.challenges = updateData.challenges;
        if (updateData.progress_item_ids !== undefined) dataObj.progress_item_ids = updateData.progress_item_ids;
        if (updateData.document_url !== undefined) dataObj.document_url = updateData.document_url;
        
        formData.append('data', JSON.stringify(dataObj));
        formData.append('document', file);
        
        // For FormData, we need to use fetch directly
        const tokenData = tokenStorage.getTokenData();
        const token = tokenData?.token;
        const fullUrl = `/api/student/team/reports/${reportId}`;
        const headers: Record<string, string> = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const fetchResponse = await fetch(fullUrl, {
          method: 'PUT',
          headers,
          body: formData,
          credentials: 'include',
        });
        
        let jsonData;
        try {
          const text = await fetchResponse.text();
          if (!text || !text.trim()) {
            jsonData = {};
          } else {
            const trimmedText = text.trim();
            if (trimmedText.startsWith('{') || trimmedText.startsWith('[')) {
              jsonData = JSON.parse(trimmedText);
            } else {
              jsonData = {};
            }
          }
        } catch (parseError) {
          console.error('❌ Failed to parse response as JSON:', parseError);
          jsonData = {};
        }
        
        response = {
          success: fetchResponse.ok,
          data: jsonData.data || jsonData,
          message: jsonData.message || jsonData.status || 'Response received',
          status: fetchResponse.status
        };
      } else {
        // Use JSON
        response = await apiClient.put<WeeklyReportResponse>(`/api/student/team/reports/${reportId}`, updateData);
      }
      
      console.log('📥 Update team weekly report API response:', response);
      
      if (response.success && response.data) {
        const data = (response.data as any).data || response.data;
        return {
          success: true,
          data: data,
          message: response.message || 'Team weekly report updated successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update team weekly report',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error updating team weekly report:', error);
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update team weekly report',
        status: 500
      };
    }
  },

  /**
   * GET /api/student/download/reports/{report_id} - Download a weekly report document
   * @param reportId - The ID of the report to download
   * @returns Promise that resolves when download starts (file is served directly)
   */
  async downloadWeeklyReport(reportId: number | string): Promise<void> {
    try {
      // Validate report ID
      if (!reportId || reportId === 'undefined' || reportId === 'null') {
        throw new Error('Invalid report ID: Report ID is required');
      }
      
      // Ensure reportId is a valid number string
      const reportIdStr = String(reportId).trim();
      if (!reportIdStr || reportIdStr === 'undefined' || reportIdStr === 'null') {
        throw new Error('Invalid report ID: Report ID cannot be empty');
      }
      
      console.log('📥 Downloading weekly report:', reportIdStr);
      
      const tokenData = tokenStorage.getTokenData();
      const token = tokenData?.token;
      
      if (!token) {
        throw new Error('Authentication required: Please log in to download reports');
      }
      
      // Get backend base URL from environment or use default
      const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000/api';
      // Normalize: remove trailing /api if present since we'll add it back
      const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;
      
      // Construct full backend URL: http://localhost:9000/api/student/download/reports/{report_id}
      const fullUrl = `${normalizedBackend}/api/student/download/reports/${reportIdStr}`;
      
      console.log('📥 Download URL:', fullUrl);
      console.log('📥 Report ID (string):', reportIdStr);
      console.log('📥 Has token:', !!token);
      
      // Use fetch with proper headers - CORS will be handled by backend
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
      });
      
      console.log('📥 Download response status:', response.status);
      console.log('📥 Download response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = `Failed to download report: ${response.statusText} (${response.status})`;
        try {
          // Try to read as JSON first
          const contentType = response.headers.get('Content-Type');
          if (contentType && contentType.includes('application/json')) {
            try {
              const text = await response.text();
              if (text && text.trim() && (text.trim().startsWith('{') || text.trim().startsWith('['))) {
                const errorData = JSON.parse(text.trim());
                console.error('❌ Download error response:', errorData);
                errorMessage = errorData.message || errorData.error || errorData.status || errorMessage;
              } else {
                errorMessage = text && text.length < 200 ? text : errorMessage;
              }
            } catch (parseError) {
              console.error('❌ Failed to parse error response as JSON:', parseError);
            }
          } else {
            // Try to read as text if not JSON
            const text = await response.text();
            console.error('❌ Download error response (text):', text);
            if (text && text.trim()) {
              try {
                const trimmedText = text.trim();
                // Only try to parse if it looks like JSON
                if (trimmedText.startsWith('{') || trimmedText.startsWith('[')) {
                  const parsed = JSON.parse(trimmedText);
                  errorMessage = parsed.message || parsed.error || parsed.status || errorMessage;
                } else {
                  // If not JSON, use the text itself if it's short
                  if (trimmedText.length < 200) {
                    errorMessage = trimmedText;
                  }
                }
              } catch {
                // If not JSON, use the text itself if it's short
                if (text.trim().length < 200) {
                  errorMessage = text.trim();
                }
              }
            }
          }
        } catch (e) {
          // Response is not JSON, use status text
          console.warn('⚠️ Could not parse error response:', e);
        }
        console.error('❌ Download failed:', {
          status: response.status,
          statusText: response.statusText,
          reportId: reportIdStr,
          url: fullUrl
        });
        
        // Check if it's a "no downloadable file" error - handle gracefully
        const errorLower = errorMessage.toLowerCase();
        if (errorLower.includes('does not have') || 
            errorLower.includes('no downloadable') ||
            errorLower.includes('no downloadable file') ||
            errorLower.includes('report does not have') ||
            errorLower.includes('not have a downloadable') ||
            errorLower.includes('doesn\'t have') ||
            errorLower.includes('missing file') ||
            errorLower.includes('file not found')) {
          // Throw user-friendly message
          throw new Error('This report does not have a downloadable document.');
        }
        
        throw new Error(errorMessage);
      }
      
      // Get the filename from Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `weekly_report_${reportId}.pdf`;
      if (contentDisposition) {
        // Try multiple patterns to extract filename
        let matches = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (matches && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        } else {
          // Try alternative pattern
          matches = contentDisposition.match(/filename\*=UTF-8''(.+)/);
          if (matches && matches[1]) {
            filename = decodeURIComponent(matches[1]);
          } else {
            // Try simple filename= pattern
            matches = contentDisposition.match(/filename=(.+)/);
            if (matches && matches[1]) {
              filename = matches[1].replace(/['"]/g, '').trim();
            }
          }
        }
      }
      
      console.log('📥 Filename from header:', filename);
      
      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ Report downloaded successfully');
    } catch (error) {
      console.error('❌ Error downloading weekly report:', error);
      throw error;
    }
  },

  /**
   * GET /api/student/list/download/reports - Get list of downloadable weekly reports
   * @param filters - Optional query parameters (page, limit, status, week_start, week_end)
   * @returns Promise with the list of downloadable reports with download links
   */
  async getDownloadableWeeklyReports(filters?: {
    page?: number;
    limit?: number;
    status?: string;
    week_start?: string;
    week_end?: string;
  }): Promise<WeeklyReportApiResponse<any[]>> {
    try {
      console.log('🔍 Fetching downloadable weekly reports', filters);
      
      // Build query parameters
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', String(filters.page));
      if (filters?.limit) params.append('limit', String(filters.limit));
      if (filters?.status) params.append('status', filters.status);
      if (filters?.week_start) params.append('week_start', filters.week_start);
      if (filters?.week_end) params.append('week_end', filters.week_end);
      
      const endpoint = `/api/student/list/download/reports${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiClient.get<any>(endpoint);
      
      console.log('📥 Get downloadable weekly reports API response:', response);
      
      if (response.success && response.data) {
        let reports: any[] = [];
        
        if (Array.isArray(response.data)) {
          reports = response.data;
        } else if ((response.data as any).data && Array.isArray((response.data as any).data)) {
          reports = (response.data as any).data;
        } else if ((response.data as any).reports && Array.isArray((response.data as any).reports)) {
          reports = (response.data as any).reports;
        }
        
        // Also extract pagination info if available
        const pageInfo = (response.data as any).data && !Array.isArray((response.data as any).data) 
          ? {
              page: (response.data as any).data.page || (response.data as any).page,
              limit: (response.data as any).data.limit || (response.data as any).limit,
              total: (response.data as any).data.total || (response.data as any).total,
              count: (response.data as any).data.count || (response.data as any).count
            }
          : null;
        
        console.log('📊 Extracted downloadable reports:', reports.length, pageInfo);
        
        return {
          success: true,
          data: reports,
          message: response.message || 'Downloadable weekly reports retrieved successfully',
          status: response.status || 200,
          ...(pageInfo && { pageInfo })
        };
      }
      
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to retrieve downloadable weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error fetching downloadable weekly reports:', error);
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to retrieve downloadable weekly reports',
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
      const response = await apiClient.get<any>('/api/supervisor/weekly/reports');
      
      if (response.success && response.data) {
        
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

  /**
   * PATCH /api/supervisor/reports/{id} - Approve or send back a weekly report (works for both individual and team reports)
   */
  async reviewWeeklyReport(reportId: number | string, payload: SupervisorReviewWeeklyReportRequest): Promise<WeeklyReportApiResponse<any>> {
    try {
      const response = await apiClient.request(`/api/supervisor/reports/${reportId}`, {
        method: 'PATCH',
        requireAuth: true,
        body: payload,
      });
      if (response.success) {
        return { success: true, data: response.data, message: response.message, status: response.status } as WeeklyReportApiResponse<any>;
      }
      return { success: false, message: response.message || 'Failed to review weekly report', status: response.status || 500 };
    } catch (error: any) {
      return { success: false, message: error.message || 'Failed to review weekly report', status: 500 };
    }
  },

  /**
   * DELETE /api/supervisor/weekly/reports - Manage individual weekly reports (archive, unarchive, delete)
   * @param reportIds - Array of report IDs to manage
   * @param action - Action to perform: 'archive', 'unarchive', or 'delete'
   * @returns Promise with the response
   */
  async manageWeeklyReports(reportIds: number[], action: 'archive' | 'unarchive' | 'delete'): Promise<WeeklyReportApiResponse<any>> {
    try {
      console.log(`📦 Managing weekly reports: ${action}`, reportIds);
      
      const requestBody = {
        report_ids: reportIds,
        action: action
      };
      
      const response = await apiClient.request('/api/supervisor/weekly/reports', {
        method: 'DELETE',
        requireAuth: true,
        body: requestBody,
      });
      
      console.log('📥 Manage weekly reports API response:', response);
      
      if (response.success) {
        return {
          success: true,
          message: response.message || `Action '${action}' performed on selected reports successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || `Failed to ${action} reports`,
        status: response.status || 500
      };
    } catch (error: any) {
      console.error(`❌ Error managing weekly reports (${action}):`, error);
      return {
        success: false,
        message: error.message || `Failed to ${action} reports`,
        status: 500
      };
    }
  },

  /**
   * DELETE /api/supervisor/manage/reports - Manage team reports (archive, unarchive, delete)
   * @param reportIds - Array of report IDs to manage
   * @param action - Action to perform: 'archive', 'unarchive', or 'delete'
   * @returns Promise with the response
   */
  async manageTeamReports(reportIds: number[], action: 'archive' | 'unarchive' | 'delete'): Promise<WeeklyReportApiResponse<any>> {
    try {
      console.log(`📦 Managing team reports: ${action}`, reportIds);
      
      const requestBody = {
        report_ids: reportIds,
        action: action
      };
      
      const response = await apiClient.request('/api/supervisor/manage/reports', {
        method: 'DELETE',
        requireAuth: true,
        body: requestBody,
      });
      
      console.log('📥 Manage team reports API response:', response);
      
      if (response.success) {
        return {
          success: true,
          message: response.message || `Action '${action}' performed on selected team reports successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || `Failed to ${action} team reports`,
        status: response.status || 500
      };
    } catch (error: any) {
      console.error(`❌ Error managing team reports (${action}):`, error);
      return {
        success: false,
        message: error.message || `Failed to ${action} team reports`,
        status: 500
      };
    }
  },

  /**
   * GET /api/supervisor/download/reports/{report_id} - Download a weekly report document
   * @param reportId - The ID of the report to download
   * @returns Promise that resolves when download starts (file is served directly)
   */
  async downloadWeeklyReport(reportId: number | string): Promise<void> {
    try {
      // Validate report ID
      if (!reportId || reportId === 'undefined' || reportId === 'null') {
        throw new Error('Invalid report ID: Report ID is required');
      }
      
      // Ensure reportId is a valid number string
      const reportIdStr = String(reportId).trim();
      if (!reportIdStr || reportIdStr === 'undefined' || reportIdStr === 'null') {
        throw new Error('Invalid report ID: Report ID cannot be empty');
      }
      
      console.log('📥 Downloading weekly report (supervisor):', reportIdStr);
      
      const tokenData = tokenStorage.getTokenData();
      const token = tokenData?.token;
      
      if (!token) {
        throw new Error('Authentication required: Please log in to download reports');
      }
      
      // Get backend base URL from environment or use default
      const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000/api';
      // Normalize: remove trailing /api if present since we'll add it back
      const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;
      
      // Construct full backend URL: http://localhost:9000/api/supervisor/download/reports/{report_id}
      const fullUrl = `${normalizedBackend}/api/supervisor/download/reports/${reportIdStr}`;
      
      console.log('📥 Download URL:', fullUrl);
      console.log('📥 Report ID (string):', reportIdStr);
      console.log('📥 Has token:', !!token);
      
      // Use fetch with proper headers - CORS will be handled by backend
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
      });
      
      console.log('📥 Download response status:', response.status);
      console.log('📥 Download response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = `Failed to download report: ${response.statusText} (${response.status})`;
        try {
          // Try to read as JSON first
          const contentType = response.headers.get('Content-Type');
          if (contentType && contentType.includes('application/json')) {
            try {
              const text = await response.text();
              if (text && text.trim() && (text.trim().startsWith('{') || text.trim().startsWith('['))) {
                const errorData = JSON.parse(text.trim());
                console.error('❌ Download error response:', errorData);
                errorMessage = errorData.message || errorData.error || errorData.status || errorMessage;
              } else {
                errorMessage = text && text.length < 200 ? text : errorMessage;
              }
            } catch (parseError) {
              console.error('❌ Failed to parse error response as JSON:', parseError);
            }
          } else {
            // Try to read as text if not JSON
            const text = await response.text();
            console.error('❌ Download error response (text):', text);
            if (text && text.trim()) {
              try {
                const trimmedText = text.trim();
                // Only try to parse if it looks like JSON
                if (trimmedText.startsWith('{') || trimmedText.startsWith('[')) {
                  const parsed = JSON.parse(trimmedText);
                  errorMessage = parsed.message || parsed.error || parsed.status || errorMessage;
                } else {
                  // If not JSON, use the text itself if it's short
                  if (trimmedText.length < 200) {
                    errorMessage = trimmedText;
                  }
                }
              } catch {
                // If not JSON, use the text itself if it's short
                if (text.trim().length < 200) {
                  errorMessage = text.trim();
                }
              }
            }
          }
        } catch (e) {
          // Response is not JSON, use status text
          console.warn('⚠️ Could not parse error response:', e);
        }
        console.error('❌ Download failed:', {
          status: response.status,
          statusText: response.statusText,
          reportId: reportIdStr,
          url: fullUrl
        });
        
        // Check if it's a "no downloadable file" error - handle gracefully
        const errorLower = errorMessage.toLowerCase();
        if (errorLower.includes('does not have') || 
            errorLower.includes('no downloadable') ||
            errorLower.includes('no downloadable file') ||
            errorLower.includes('report does not have') ||
            errorLower.includes('not have a downloadable') ||
            errorLower.includes('doesn\'t have') ||
            errorLower.includes('missing file') ||
            errorLower.includes('file not found')) {
          // Throw user-friendly message
          throw new Error('This report does not have a downloadable document.');
        }
        
        throw new Error(errorMessage);
      }
      
      // Get the filename from Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `weekly_report_${reportId}.pdf`;
      if (contentDisposition) {
        // Try multiple patterns to extract filename
        let matches = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (matches && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        } else {
          // Try alternative pattern
          matches = contentDisposition.match(/filename\*=UTF-8''(.+)/);
          if (matches && matches[1]) {
            filename = decodeURIComponent(matches[1]);
          } else {
            // Try simple filename= pattern
            matches = contentDisposition.match(/filename=(.+)/);
            if (matches && matches[1]) {
              filename = matches[1].replace(/['"]/g, '').trim();
            }
          }
        }
      }
      
      console.log('📥 Filename from header:', filename);
      
      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ Report downloaded successfully');
    } catch (error) {
      console.error('❌ Error downloading weekly report:', error);
      throw error;
    }
  },

  /**
   * GET /api/supervisor/weekly/reports - Get team weekly reports with optional filters
   * @param filters - Optional query parameters (page, limit, status, week_start, week_end)
   * @returns Promise with the list of team weekly reports
   */
  async getTeamWeeklyReports(filters?: {
    page?: number;
    limit?: number;
    status?: string;
    week_start?: string;
    week_end?: string;
  }): Promise<WeeklyReportApiResponse<any>> {
    try {
      console.log('🔍 Fetching team weekly reports (supervisor view)', filters);
      
      // Build query parameters
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', String(filters.page));
      if (filters?.limit) params.append('limit', String(filters.limit));
      if (filters?.status) params.append('status', filters.status);
      if (filters?.week_start) params.append('week_start', filters.week_start);
      if (filters?.week_end) params.append('week_end', filters.week_end);
      
      const endpoint = `/api/supervisor/weekly/reports${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiClient.get<any>(endpoint);
      
      console.log('📥 Get team weekly reports API response:', response);
      
      if (response.success && response.data) {
        // Handle different possible response structures (same as individual reports)
        let reports: any[] = [];
        
        if (Array.isArray(response.data)) {
          reports = response.data;
        } else if ((response.data as any).data) {
          const nestedData = (response.data as any).data;
          if (Array.isArray(nestedData)) {
            reports = nestedData;
          } else if ((nestedData as any).data && Array.isArray((nestedData as any).data)) {
            reports = (nestedData as any).data;
          } else if ((nestedData as any).reports && Array.isArray((nestedData as any).reports)) {
            reports = (nestedData as any).reports;
          }
        } else if ((response.data as any).reports && Array.isArray((response.data as any).reports)) {
          reports = (response.data as any).reports;
        }
        
        // Also extract pagination info if available
        const pageInfo = (response.data as any).data && !Array.isArray((response.data as any).data) 
          ? {
              page: (response.data as any).data.page || (response.data as any).page,
              limit: (response.data as any).data.limit || (response.data as any).limit,
              total: (response.data as any).data.total || (response.data as any).total,
              count: (response.data as any).data.count || (response.data as any).count
            }
          : null;
        
        console.log('📊 Extracted team reports:', reports.length, pageInfo);
        
        return {
          success: true,
          data: reports,
          message: response.message || 'Team weekly reports retrieved successfully',
          status: response.status || 200,
          ...(pageInfo && { pageInfo })
        };
      }
      
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to retrieve team weekly reports',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error fetching team weekly reports:', error);
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to retrieve team weekly reports',
        status: 500
      };
    }
  },

  /**
   * PATCH /api/supervisor/team/reports/{id} - Approve or send back a team report
   * @param reportId - The ID of the team report to review
   * @param payload - Action ('approve' or 'sendback') and optional comment
   * @returns Promise with the response
   */
  async reviewTeamReport(reportId: number | string, payload: SupervisorReviewWeeklyReportRequest): Promise<WeeklyReportApiResponse<any>> {
    try {
      const reportIdStr = String(reportId);
      const response = await apiClient.request(`/api/supervisor/team/reports/${reportIdStr}`, {
        method: 'PATCH',
        requireAuth: true,
        body: payload,
      });
      
      if (response.success) {
        return { 
          success: true, 
          data: response.data?.data || response.data, 
          message: response.message || response.data?.status || 'Team report reviewed successfully', 
          status: response.status || response.data?.status_code || 200 
        } as WeeklyReportApiResponse<any>;
      }
      
      return { 
        success: false, 
        message: response.message || response.data?.status || 'Failed to review team report', 
        status: response.status || response.data?.status_code || 500 
      };
    } catch (error: any) {
      console.error('❌ Error reviewing team report:', error);
      return { 
        success: false, 
        message: error.message || 'Failed to review team report', 
        status: 500 
      };
    }
  }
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
