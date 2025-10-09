import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useStudentProposals } from '../../../../hooks/useStudentProposals';
import { ProposalWindow } from '../../../../types/window';
import { studentProposalApi } from '../../../../lib/api/proposals';
import { ProposalWindowCard } from '../../../../components/cards/window';
import { ProposalSubmissionForm } from '../../../../components/proposal';
import Toast from '../../../../components/common/Toast';

import { Buttons } from '../../../../components/buttons';
interface ProposalSubmissionData {
  title: string;
  subfield: string;
  abstract: string;
  categories: string;
  document_url: string;
  window_id: number;
  submit: boolean;
}

export default function StudentProposalsPage() {
  const [selectedWindow, setSelectedWindow] = useState<ProposalWindow | null>(null);
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const {
    windows,
    loading,
    error,
    refreshWindows,
  } = useStudentProposals();

  const handleSubmitProposal = (window: ProposalWindow) => {
    setSelectedWindow(window);
    setShowSubmissionForm(true);
  };

  const handleSubmitProposalData = async (data: ProposalSubmissionData): Promise<boolean> => {
    if (!selectedWindow) return false;

    try {
      console.log('Submitting proposal for window:', selectedWindow.id);
      console.log('Proposal data:', data);
      
      const response = await studentProposalApi.submitProposal(data);
      
      if (response.success && response.data) {
        const action = data.submit ? 'submitted' : 'saved as draft';
        setToast({ 
          message: response.data.message || `Proposal ${action} successfully!`, 
          type: 'success' 
        });
        
        setShowSubmissionForm(false);
        setSelectedWindow(null);
        refreshWindows();
        
        return true;
      } else {
        setToast({ 
          message: response.message || 'Failed to submit proposal. Please try again.', 
          type: 'error' 
        });
        return false;
      }
    } catch (error) {
      console.error('Error submitting proposal:', error);
      setToast({ 
        message: 'Failed to submit proposal. Please try again.', 
        type: 'error' 
      });
      return false;
    }
  };

  const handleCancelSubmission = () => {
    setShowSubmissionForm(false);
    setSelectedWindow(null);
  };

  const activeWindows = windows.filter(window => window.status === 'active');
  const upcomingWindows = windows.filter(window => window.status === 'upcoming');
  const expiredWindows = windows.filter(window => window.status === 'expired');

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['student']}>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading proposal windows...</span>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['student']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Proposal Submissions</h1>
                <p className="mt-1 text-sm text-gray-600">
                  View and submit your research proposals
                </p>
              </div>
              <Buttons onClick={refreshWindows}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg
                  className="-ml-1 mr-2 h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh
              </Buttons>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Windows */}
          {activeWindows.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Submission Windows</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeWindows.map((window) => (
                  <ProposalWindowCard
                    key={window.id}
                    window={window}
                    onSubmitProposal={handleSubmitProposal}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Windows */}
          {upcomingWindows.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Submission Windows</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingWindows.map((window) => (
                  <ProposalWindowCard
                    key={window.id}
                    window={window}
                    onSubmitProposal={handleSubmitProposal}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Expired Windows */}
          {expiredWindows.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Closed Submission Windows</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {expiredWindows.map((window) => (
                  <ProposalWindowCard
                    key={window.id}
                    window={window}
                    onSubmitProposal={handleSubmitProposal}
                  />
                ))}
              </div>
            </div>
          )}

          {/* No Windows */}
          {windows.length === 0 && !loading && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No proposal windows available</h3>
              <p className="mt-1 text-sm text-gray-500">
                There are currently no proposal submission windows open.
              </p>
            </div>
          )}

          {/* Proposal Submission Form Modal */}
          {showSubmissionForm && selectedWindow && (
            <ProposalSubmissionForm
              window={selectedWindow}
              onSubmit={handleSubmitProposalData}
              onCancel={handleCancelSubmission}
            />
          )}

          {/* Toast Notifications */}
          {toast && (
            <Toast
              message={toast.message}
              type={toast.type}
              onClose={() => setToast(null)}
            />
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
