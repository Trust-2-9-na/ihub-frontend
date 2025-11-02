import React, { useState, useEffect } from 'react';
import { AdminActivityLog } from '../../types/user';
import { adminActivityLogger } from '../../lib/admin/activityLogger';
import { Buttons } from '../buttons/index';

interface AdminActivityLogViewerProps {
  adminId?: string; // If provided, shows logs for specific admin
  limit?: number;
}

export default function AdminActivityLogViewer({ 
  adminId, 
  limit = 50 
}: AdminActivityLogViewerProps) {
  const [logs, setLogs] = useState<AdminActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'user_management' | 'admin_management' | 'cohort_management' | 'system'>('all');

  useEffect(() => {
    loadLogs();
  }, [adminId, limit, filter]);

  const loadLogs = () => {
    setLoading(true);
    
    let filteredLogs: AdminActivityLog[];
    
    if (adminId) {
      filteredLogs = adminActivityLogger.getAdminLogs(adminId, limit);
    } else {
      filteredLogs = adminActivityLogger.getAllLogs(limit);
    }

    // Apply additional filters
    if (filter !== 'all') {
      filteredLogs = filteredLogs.filter(log => {
        switch (filter) {
          case 'user_management':
            return log.resource === 'users';
          case 'admin_management':
            return log.resource === 'admins' || log.resource === 'admin_privileges';
          case 'cohort_management':
            return log.resource === 'cohorts';
          case 'system':
            return log.resource === 'system' || log.resource === 'submission_windows';
          default:
            return true;
        }
      });
    }

    setLogs(filteredLogs);
    setLoading(false);
  };

  const getActionColor = (action: string): string => {
    if (action.includes('created')) return 'text-green-600 bg-green-100';
    if (action.includes('updated')) return 'text-blue-600 bg-blue-100';
    if (action.includes('deleted')) return 'text-red-600 bg-red-100';
    if (action.includes('login')) return 'text-purple-600 bg-purple-100';
    if (action.includes('logout')) return 'text-gray-600 bg-gray-100';
    return 'text-gray-600 bg-gray-100';
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const getActionDisplayName = (action: string): string => {
    return action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Admin Activity Log
          </h3>
          <div className="flex space-x-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Activities</option>
              <option value="user_management">User Management</option>
              <option value="admin_management">Admin Management</option>
              <option value="cohort_management">Cohort Management</option>
              <option value="system">System</option>
            </select>
            <Buttons
              onClick={loadLogs}
              className="px-3 py-1 text-sm"
            >
              Refresh
            </Buttons>
          </div>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-500">No activity logs found</div>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getActionColor(log.action)}`}>
                        {getActionDisplayName(log.action)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {log.resource}
                        {log.resourceId && ` #${log.resourceId}`}
                      </span>
                    </div>
                    
                    {log.details && Object.keys(log.details).length > 0 && (
                      <div className="text-sm text-gray-600 mb-2">
                        <details className="cursor-pointer">
                          <summary className="hover:text-gray-800">View Details</summary>
                          <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </details>
                      </div>
                    )}
                    
                    <div className="text-xs text-gray-500">
                      Admin ID: {log.adminId}
                      {log.ipAddress && ` • IP: ${log.ipAddress}`}
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500 ml-4">
                    {formatTimestamp(log.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {logs.length >= limit && (
          <div className="mt-4 text-center">
            <div className="text-sm text-gray-500">
              Showing {logs.length} most recent activities
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
