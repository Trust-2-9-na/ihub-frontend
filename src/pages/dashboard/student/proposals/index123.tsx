import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { Buttons } from '../../../../components/buttons/index';
import { Clock, CheckCircle, XCircle, FileText, Eye, Edit, Trash2, Plus, RefreshCw, Calendar, AlertTriangle } from 'lucide-react';
import { useStudentSubmissionWindows } from '../../../../hooks/useStudentSubmissionWindows';
import SubmissionWindowsList from '../../../../components/student/SubmissionWindowsList';
import { useStudentProposalSubmissions } from '../../../../hooks/useStudentProposalSubmissions';
import { ProposalSubmission } from '../../../../types/proposal';

export default function StudentProposals() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedWindow, setSelectedWindow] = useState<string | null>(null);
  const [showWindowsList, setShowWindowsList] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Use the real hooks for data management
  const {
    activeWindows,
    loading: windowsLoading,
    error: windowsError,
    isWindowActive,
    getWindowById
  } = useStudentSubmissionWindows();

  const {
    proposals,
    loading: proposalsLoading,
    error: proposalsError,
    submitProposal,
    refreshProposals
  } = useStudentProposalSubmissions();

  const handleCreateProposal = () => {
    if (activeWindows.length === 0) {
      setToast({ 
        message: 'No active submission windows available. Please check back later.', 
        type: 'info' 
      });
      return;
    }
    setShowCreateForm(true);
  };

  const handleSelectWindow = (windowId: string) => {
    setSelectedWindow(windowId);
    setShowCreateForm(true);
    setShowWindowsList(false);
  };

  const handleSubmitProposal = async (data: any) => {
    if (!selectedWindow) {
      setToast({ 
        message: 'Please select a submission window first.', 
        type: 'error' 
      });
      return;
    }

    if (!isWindowActive(selectedWindow)) {
      setToast({ 
        message: 'The selected submission window is no longer active.', 
        type: 'error' 
      });
      return;
    }

    try {
      const success = await submitProposal({
        title: data.title,
        subfield: data.subfield,
        abstract: data.abstract,
        categories: data.categories,
        document_url: data.document_url,
        window_id: parseInt(selectedWindow),
        submit: true
      });

      if (success) {
        setToast({ 
          message: 'Proposal submitted successfully!', 
          type: 'success' 
        });
        setShowCreateForm(false);
        setSelectedWindow(null);
      } else {
        setToast({ 
          message: 'Failed to submit proposal. Please try again.', 
          type: 'error' 
        });
      }
    } catch (error) {
      setToast({ 
        message: 'An error occurred while submitting the proposal.', 
        type: 'error' 
      });
    }
  };

  const handleEditProposal = (proposal: ProposalSubmission) => {
    console.log('Edit proposal:', proposal);
    // TODO: Implement edit functionality
    setToast({ message: 'Edit functionality coming soon!', type: 'info' });
  };

  const handleSubmitExistingProposal = async (proposal: ProposalSubmission) => {
    if (!proposal.windowId || !isWindowActive(proposal.windowId.toString())) {
      setToast({ 
        message: 'Cannot submit: No active submission window available.', 
        type: 'error' 
      });
      return;
    }

    try {
      const success = await submitProposal({
        title: proposal.title,
        subfield: proposal.subfield || 'General',
        abstract: proposal.abstract || '',
        categories: proposal.category || '',
        document_url: proposal.files?.[0]?.url || '',
        window_id: parseInt(proposal.windowId),
        submit: true
      });

      if (success) {
        setToast({ 
          message: 'Proposal submitted successfully!', 
          type: 'success' 
        });
      } else {
        setToast({ 
          message: 'Failed to submit proposal. Please try again.', 
          type: 'error' 
        });
      }
    } catch (error) {
      setToast({ 
        message: 'An error occurred while submitting the proposal.', 
        type: 'error' 
      });
    }
  };

  const handleDeleteProposal = (proposal: ProposalSubmission) => {
    if (window.confirm(`Are you sure you want to delete "${proposal.title}"?`)) {
      // TODO: Implement delete functionality
      setToast({ message: 'Delete functionality coming soon!', type: 'info' });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={20} className="text-yellow-600" />;
      case 'approved':
        return <CheckCircle size={20} className="text-green-600" />;
      case 'rejected':
        return <XCircle size={20} className="text-red-600" />;
      case 'draft':
        return <FileText size={20} className="text-gray-600" />;
      default:
        return <Clock size={20} className="text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <ProtectedRoute allowedRoles={['student']}>
      <DashboardLayout>
        <div className="p-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">My Proposals</h1>
            <p className="text-gray-600 mt-1">Manage your research proposals</p>
          </div>

          {/* Submission Windows Status */}
          <div className="mb-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Submission Windows</h2>
                <Buttons
                  onClick={() => setShowWindowsList(!showWindowsList)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Calendar size={16} className="mr-2" />
                  {showWindowsList ? 'Hide Windows' : 'View All Windows'}
                </Buttons>
              </div>
              
              {windowsLoading ? (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 text-blue-600">
                    <RefreshCw size={20} className="animate-spin" />
                    <span className="font-medium">Loading submission windows...</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Please wait while we fetch available submission windows.
                  </div>
                </div>
              ) : windowsError ? (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 text-red-600">
                    <XCircle size={20} />
                    <span className="font-medium">Error loading windows</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {windowsError}. Please try refreshing or contact support.
                  </div>
                </div>
              ) : activeWindows.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle size={20} />
                    <span className="font-medium">{activeWindows.length} active submission window(s) available</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    You can submit proposals through these active windows.
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 text-orange-600">
                    <AlertTriangle size={20} />
                    <span className="font-medium">No active submission windows</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    There are currently no active submission windows. Please check back later or contact your administrator.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Submission Windows List */}
          {showWindowsList && (
            <div className="mb-8">
              <SubmissionWindowsList
                onSelectWindow={handleSelectWindow}
                showSelectButton={true}
                selectedWindowId={selectedWindow || undefined}
                filter="all"
              />
            </div>
          )}

          {/* Create Proposal Form */}
          {showCreateForm && (
            <div className="mb-8 bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Create New Proposal</h2>
                <Buttons
                  onClick={() => {
                    setShowCreateForm(false);
                    setSelectedWindow(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </Buttons>
              </div>
              
              {/* Window Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Submission Window
                </label>
                <select
                  value={selectedWindow || ''}
                  onChange={(e) => setSelectedWindow(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a window...</option>
                  {activeWindows.map((window) => (
                    <option key={window.id} value={window.id}>
                      {window.title} (Active)
                    </option>
                  ))}
                </select>
                {selectedWindow && (
                  <div className="mt-2 text-sm text-gray-600">
                    Selected: {getWindowById(selectedWindow)?.title}
                  </div>
                )}
              </div>

              {/* Simple Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Title
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your project title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department/Subfield
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Computer Science"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your research proposal"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <Buttons
                    onClick={() => {
                      setShowCreateForm(false);
                      setSelectedWindow(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </Buttons>
                  <Buttons
                    onClick={() => handleSubmitProposal({ 
                      title: 'New Proposal', 
                      subfield: 'General',
                      abstract: '',
                      categories: '',
                      document_url: ''
                    })}
                    disabled={!selectedWindow}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    Create Proposal
                  </Buttons>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mb-6 flex justify-between items-center">
            <div className="flex space-x-3">
              <Buttons
                onClick={handleCreateProposal}
                disabled={activeWindows.length === 0}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus size={16} className="mr-2" />
                Create Proposal
              </Buttons>
              <Buttons
                onClick={refreshProposals}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <RefreshCw size={16} className="mr-2" />
                Refresh
              </Buttons>
            </div>
          </div>

          {/* Proposals List */}
          {proposalsLoading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw size={32} className="animate-spin text-gray-400" />
              <span className="ml-2 text-gray-600">Loading proposals...</span>
            </div>
          ) : proposals.length === 0 ? (
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No proposals yet</h3>
              <p className="text-gray-600 mb-4">
                {activeWindows.length > 0 
                  ? 'Get started by creating your first research proposal.'
                  : 'No active submission windows available. Please check back later.'
                }
              </p>
              {activeWindows.length > 0 && (
                <Buttons
                  onClick={handleCreateProposal}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  <Plus size={16} className="mr-2" />
                  Create Your First Proposal
                </Buttons>
              )}
            </div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {proposals.map((proposal) => (
                  <li key={proposal.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          {getStatusIcon(proposal.status)}
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <h3 className="text-lg font-medium text-gray-900">
                              {proposal.title}
                            </h3>
                            <span className={`ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(proposal.status)}`}>
                              {proposal.status}
                            </span>
                          </div>
                          <div className="mt-1 text-sm text-gray-500">
                            <p>Window: {getWindowById(proposal.windowId?.toString() || '')?.title || 'Unknown Window'}</p>
                            <p>Department: {proposal.subfield}</p>
                            {proposal.submittedAt && (
                              <p>Submitted: {formatDate(proposal.submittedAt)}</p>
                            )}
                            {proposal.reviewedAt && (
                              <p>Reviewed: {formatDate(proposal.reviewedAt)}</p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Buttons
                          onClick={() => console.log('View proposal:', proposal.id)}
                          className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        >
                          <Eye size={16} className="mr-1" />
                          View
                        </Buttons>
                        {proposal.status === 'draft' && (
                          <>
                            <Buttons
                              onClick={() => handleEditProposal(proposal)}
                              className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                            >
                              <Edit size={16} className="mr-1" />
                              Edit
                            </Buttons>
                            <Buttons
                              onClick={() => handleSubmitExistingProposal(proposal)}
                              disabled={!proposal.windowId || !isWindowActive(proposal.windowId.toString())}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Submit
                            </Buttons>
                            <Buttons
                              onClick={() => handleDeleteProposal(proposal)}
                              className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-red-700 bg-white hover:bg-red-50"
                            >
                              <Trash2 size={16} className="mr-1" />
                              Delete
                            </Buttons>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Toast */}
          {toast && (
            <div className="fixed bottom-4 right-4 z-50">
              <div className={`px-6 py-3 rounded-lg shadow-lg ${
                toast.type === 'success' ? 'bg-green-500 text-white' :
                toast.type === 'error' ? 'bg-red-500 text-white' :
                'bg-blue-500 text-white'
              }`}>
                {toast.message}
                <Buttons
                  onClick={() => setToast(null)}
                  className="ml-4 text-white hover:text-gray-200"
                >
                  ×
                </Buttons>
              </div>
            </div>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
