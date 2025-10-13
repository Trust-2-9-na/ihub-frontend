import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout.tsx';
import ProtectedRoute from '../../../../guards/ProtectedRoute.tsx';
import { Buttons } from '../../../../components/buttons/index';
import { Clock, CheckCircle, XCircle, FileText, Eye, Edit, Trash2, Plus, RefreshCw } from 'lucide-react';

// Mock data for development
const mockProposals = [
  {
    id: '1',
    title: 'AI-Powered Learning Management System',
    status: 'pending',
    windowTitle: 'Spring 2024 Research Window',
    subfield: 'Computer Science',
    submittedAt: '2024-01-15T10:30:00Z',
    reviewedAt: null
  },
  {
    id: '2',
    title: 'Sustainable Energy Solutions',
    status: 'approved',
    windowTitle: 'Spring 2024 Research Window',
    subfield: 'Environmental Engineering',
    submittedAt: '2024-01-10T14:20:00Z',
    reviewedAt: '2024-01-20T09:15:00Z'
  },
  {
    id: '3',
    title: 'Mobile Health Monitoring App',
    status: 'draft',
    windowTitle: 'Spring 2024 Research Window',
    subfield: 'Software Engineering',
    submittedAt: null,
    reviewedAt: null
  }
];

const mockWindows = [
  {
    id: '1',
    title: 'Spring 2024 Research Window',
    status: 'active'
  },
  {
    id: '2',
    title: 'Summer 2024 Research Window',
    status: 'upcoming'
  }
];

export default function StudentProposals() {
  const [proposals, setProposals] = useState(mockProposals);
  const [windows] = useState(mockWindows);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedWindow, setSelectedWindow] = useState<string | null>(null);

  const handleCreateProposal = () => {
    setShowCreateForm(true);
  };

  const handleSubmitProposal = async (data: any) => {
    setIsSubmitting(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Add new proposal to the list
    const newProposal = {
      id: Date.now().toString(),
      title: data.projectTitle || 'New Research Proposal',
      status: 'draft',
      windowTitle: windows.find(w => w.id === selectedWindow)?.title || 'Unknown Window',
      subfield: data.subfield || 'General',
      submittedAt: null,
      reviewedAt: null
    };
    
    setProposals(prev => [...prev, newProposal]);
    setShowCreateForm(false);
    setSelectedWindow(null);
    setIsSubmitting(false);
  };

  const handleEditProposal = (proposalId: string) => {
    console.log('Edit proposal:', proposalId);
    // TODO: Implement edit functionality
  };

  const handleSubmitExistingProposal = (proposalId: string) => {
    setProposals(prev => prev.map(p => 
      p.id === proposalId 
        ? { ...p, status: 'pending', submittedAt: new Date().toISOString() }
        : p
    ));
    console.log('Proposal submitted:', proposalId);
  };

  const handleDeleteProposal = (proposalId: string) => {
    if (window.confirm('Are you sure you want to delete this proposal?')) {
      setProposals(prev => prev.filter(p => p.id !== proposalId));
      console.log('Proposal deleted:', proposalId);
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

          {/* Create Proposal Form */}
          {showCreateForm && (
            <div className="mb-8 bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Create New Proposal</h2>
                <Buttons
                  onClick={() => setShowCreateForm(false)}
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
                  {windows.map((window) => (
                    <option key={window.id} value={window.id}>
                      {window.title} ({window.status === 'active' ? 'Active' : window.status})
                    </option>
                  ))}
                </select>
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
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </Buttons>
                  <Buttons
                    onClick={() => handleSubmitProposal({ projectTitle: 'New Proposal', subfield: 'General' })}
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Creating...' : 'Create Proposal'}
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
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus size={16} className="mr-2" />
                Create Proposal
              </Buttons>
              <Buttons
                onClick={() => console.log('Refresh proposals')}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <RefreshCw size={16} className="mr-2" />
                Refresh
              </Buttons>
            </div>
          </div>

          {/* Proposals List */}
          {proposals.length === 0 ? (
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No proposals yet</h3>
              <p className="text-gray-600 mb-4">Get started by creating your first research proposal.</p>
              <Buttons
                onClick={handleCreateProposal}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus size={16} className="mr-2" />
                Create Your First Proposal
              </Buttons>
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
                            <p>Window: {proposal.windowTitle}</p>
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
                              onClick={() => handleEditProposal(proposal.id)}
                              className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                            >
                              <Edit size={16} className="mr-1" />
                              Edit
                            </Buttons>
                            <Buttons
                              onClick={() => handleSubmitExistingProposal(proposal.id)}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                            >
                              Submit
                            </Buttons>
                            <Buttons
                              onClick={() => handleDeleteProposal(proposal.id)}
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
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
