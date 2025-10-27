import React, { useState } from 'react';
import { SupervisorCohortsTest, SupervisorCohortDetailTest } from '../components/debug/SupervisorCohortsTest';
import { Buttons } from '../../components/buttons';

export default function SupervisorCohortsDebugPage() {
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [showDetail, setShowDetail] = useState(false);

  const handleViewDetail = (cohortId: string) => {
    setSelectedCohortId(cohortId);
    setShowDetail(true);
  };

  const handleBackToList = () => {
    setShowDetail(false);
    setSelectedCohortId('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow">
          <div className="px-4 py-6 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Supervisor Cohorts API Test</h1>
                <p className="mt-1 text-sm text-gray-600">
                  Testing the integration with the supervisor cohorts API endpoint
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-500">
                  API Endpoint: <code className="bg-gray-100 px-2 py-1 rounded">/api/cohort/supervisors</code>
                </div>
                {showDetail && (
                  <Buttons variant="contained" color="default" onClick={handleBackToList}
                    
                  >
                    Back to List
                  </Buttons>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mt-6">
          {showDetail ? (
            <SupervisorCohortDetailTest cohortId={selectedCohortId} />
          ) : (
            <SupervisorCohortsTest />
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Testing Instructions</h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>This page tests the supervisor cohorts API integration</li>
                  <li>The API endpoint <code>/api/cohort/supervisors</code> should return cohorts assigned to the current supervisor</li>
                  <li>Check the browser console for detailed API request/response logs</li>
                  <li>Verify that the data is properly transformed from API format to internal format</li>
                  <li>Test pagination, error handling, and loading states</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* API Documentation */}
        <div className="mt-6 bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">API Integration Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Available Functions</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li><code>fetchSupervisorCohorts(page, pageSize)</code> - Fetch paginated list</li>
                  <li><code>fetchSupervisorCohortById(id)</code> - Fetch single cohort</li>
                  <li><code>transformSupervisorCohortAPI(apiCohort)</code> - Transform API data</li>
                </ul>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">React Hooks</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li><code>useSupervisorCohorts(options)</code> - Manage cohorts list</li>
                  <li><code>useSupervisorCohort(options)</code> - Manage single cohort</li>
                </ul>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Expected API Response Format</h4>
              <pre className="bg-gray-100 p-4 rounded-md text-xs overflow-auto">
{`{
  "data": {
    "cohorts": [
      {
        "cohort_id": 1,
        "name": "Cohort Name",
        "description": "Description",
        "start_date": "2024-01-01",
        "end_date": "2024-12-31",
        "is_archived": false,
        "created_at": "2024-01-01T00:00:00Z",
        "created_by": "user_id",
        "student_count": 10,
        "supervisor_count": 1,
        "mentor_count": 2
      }
    ],
    "total_count": 1,
    "page": 1,
    "page_size": 10
  },
  "status": "success",
  "status_code": 200
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
