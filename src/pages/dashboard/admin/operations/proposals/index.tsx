import React, { useState } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import { Header, Statistics, Filters, ProposalsTable } from '../../../../../sections/proposals-opsadmin';
import {
  ClipboardList,
  Edit,
  CheckCircle,
  XCircle,
  Ban,
  Play,
  RefreshCw,
  Search,
  Filter,
  X,
  FileText,
  Clock,
  User
} from 'lucide-react';

// Mock data for Operations Admin - Full proposal management access
const mockProposals = [
  {
    id: '1',
    title: 'AI-Powered Learning Management System',
    description: 'An intelligent system to enhance student learning through AI-driven personalization',
    student: {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@university.edu',
      year: 'Senior'
    },
    supervisor: {
      id: '1',
      name: 'Dr. Jane Smith',
      email: 'jane.smith@university.edu'
    },
    status: 'pending',
    submissionDate: '2024-10-08',
    deadline: '2024-12-15',
    cohort: 'Fall 2024 Cohort',
    category: 'Software Development',
    budget: 5000,
    duration: '6 months',
    requirements: [
      'Technical specifications document',
      'Project timeline and milestones',
      'Budget breakdown',
      'Risk assessment'
    ]
  },
  {
    id: '2',
    title: 'Blockchain-Based Academic Credential Verification',
    description: 'A secure system for verifying academic credentials using blockchain technology',
    student: {
      id: '2',
      name: 'Alice Johnson',
      email: 'alice.johnson@university.edu',
      year: 'Junior'
    },
    supervisor: {
      id: '2',
      name: 'Dr. Bob Wilson',
      email: 'bob.wilson@university.edu'
    },
    status: 'approved',
    submissionDate: '2024-10-05',
    deadline: '2024-12-15',
    cohort: 'Fall 2024 Cohort',
    category: 'Blockchain Technology',
    budget: 7500,
    duration: '8 months',
    requirements: [
      'Technical specifications document',
      'Project timeline and milestones',
      'Budget breakdown',
      'Risk assessment',
      'Security analysis'
    ]
  },
  {
    id: '3',
    title: 'IoT-Based Smart Campus Monitoring System',
    description: 'A comprehensive IoT solution for monitoring campus facilities and resources',
    student: {
      id: '3',
      name: 'Bob Smith',
      email: 'bob.smith@university.edu',
      year: 'Senior'
    },
    supervisor: {
      id: '3',
      name: 'Dr. Carol Davis',
      email: 'carol.davis@university.edu'
    },
    status: 'rejected',
    submissionDate: '2024-10-03',
    deadline: '2024-12-15',
    cohort: 'Fall 2024 Cohort',
    category: 'IoT & Hardware',
    budget: 12000,
    duration: '10 months',
    requirements: [
      'Technical specifications document',
      'Project timeline and milestones',
      'Budget breakdown',
      'Risk assessment',
      'Hardware specifications'
    ]
  },
  {
    id: '4',
    title: 'Machine Learning for Predictive Analytics in Education',
    description: 'Using ML algorithms to predict student performance and optimize learning outcomes',
    student: {
      id: '4',
      name: 'Sarah Wilson',
      email: 'sarah.wilson@university.edu',
      year: 'Graduate'
    },
    supervisor: {
      id: '1',
      name: 'Dr. Jane Smith',
      email: 'jane.smith@university.edu'
    },
    status: 'draft',
    submissionDate: '2024-10-10',
    deadline: '2024-12-15',
    cohort: 'Fall 2024 Cohort',
    category: 'Machine Learning',
    budget: 8000,
    duration: '12 months',
    requirements: [
      'Technical specifications document',
      'Project timeline and milestones',
      'Budget breakdown',
      'Risk assessment',
      'Data privacy analysis'
    ]
  }
];

export default function OperationsAdminProposalsPage() {
  const { user } = useAuth();
  const [proposals, setProposals] = useState(mockProposals);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedProposal, setSelectedProposal] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Debug logging (development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('OperationsAdminProposalsPage - User:', user);
    console.log('OperationsAdminProposalsPage - User adminType:', user?.adminType);
    console.log('OperationsAdminProposalsPage - User role:', user?.role);
  }

  const filteredProposals = proposals.filter(proposal => {
    const matchesSearch = searchTerm === '' ||
      proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.supervisor.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || proposal.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || proposal.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleApproveProposal = (proposalId: string) => {
    setProposals(prev => prev.map(p =>
      p.id === proposalId
        ? { ...p, status: 'approved' }
        : p
    ));
    setToast({ message: 'Proposal approved successfully', type: 'success' });
  };

  const handleRejectProposal = (proposalId: string) => {
    setProposals(prev => prev.map(p =>
      p.id === proposalId
        ? { ...p, status: 'rejected' }
        : p
    ));
    setToast({ message: 'Proposal rejected', type: 'info' });
  };

  const handleEnableProposal = (proposalId: string) => {
    setProposals(prev => prev.map(p =>
      p.id === proposalId
        ? { ...p, status: 'pending' }
        : p
    ));
    setToast({ message: 'Proposal enabled successfully', type: 'success' });
  };

  const handleDisableProposal = (proposalId: string) => {
    setProposals(prev => prev.map(p =>
      p.id === proposalId
        ? { ...p, status: 'disabled' }
        : p
    ));
    setToast({ message: 'Proposal disabled', type: 'info' });
  };

  const handleEditProposal = (proposal: any) => {
    setToast({ message: `Edit proposal "${proposal.title}" functionality`, type: 'info' });
  };

  const handleViewDetails = (proposal: any) => {
    setSelectedProposal(proposal);
    setShowDetailsModal(true);
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setToast({ message: 'Data refreshed successfully!', type: 'success' });
    }, 1000);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedProposal(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-blue-100 text-blue-800';
      case 'disabled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle size={16} />;
      case 'rejected': return <XCircle size={16} />;
      case 'pending': return <Clock size={16} />;
      case 'draft': return <FileText size={16} />;
      case 'disabled': return <Ban size={16} />;
      default: return <Clock size={16} />;
    }
  };

  const hasActiveFilters = searchTerm !== '' || statusFilter !== 'all' || categoryFilter !== 'all';

  const categories = [...new Set(proposals.map(p => p.category))];

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard
        privilegeId="proposal_read"
        requireOpsAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <ClipboardList size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need Operations Admin privileges to access proposal management.
              </p>
              <p className="text-sm text-gray-500">
                Current user: {user?.username} | Role: {user?.role} | AdminType: {user?.adminType}
              </p>
            </div>
          </div>
        }
      >
        <DashboardLayout>
          <div className="space-y-6">
            <Header onRefresh={handleRefresh} />
            <Statistics proposals={proposals} />
            <Filters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              proposals={proposals}
              onClearFilters={clearFilters}
            />
            <ProposalsTable
              proposals={filteredProposals}
              loading={loading}
              hasActiveFilters={hasActiveFilters}
              onViewDetails={handleViewDetails}
              onApproveProposal={handleApproveProposal}
              onRejectProposal={handleRejectProposal}
            />

            {/* Details Modal */}
            {showDetailsModal && selectedProposal && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Proposal Details</h3>
                      <Buttons onClick={handleCloseDetails} variant="text">
                        <X size={20} />
                      </Buttons>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{selectedProposal.title}</h4>
                        <p className="text-gray-600 mt-1">{selectedProposal.description}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Student</label>
                          <div className="flex items-center mt-1">
                            <div className="flex-shrink-0 h-8 w-8">
                              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                <span className="text-xs font-medium text-blue-600">
                                  {selectedProposal.student.name.split(' ').map((n: string) => n[0]).join('')}
                                </span>
                              </div>
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{selectedProposal.student.name}</div>
                              <div className="text-sm text-gray-500">{selectedProposal.student.email}</div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Supervisor</label>
                          <div className="flex items-center mt-1">
                            <div className="flex-shrink-0 h-8 w-8">
                              <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                                <User size={16} className="text-purple-600" />
                              </div>
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{selectedProposal.supervisor.name}</div>
                              <div className="text-sm text-gray-500">{selectedProposal.supervisor.email}</div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Status</label>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedProposal.status)}`}>
                            {getStatusIcon(selectedProposal.status)}
                            <span className="ml-1 capitalize">{selectedProposal.status}</span>
                          </span>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Category</label>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            {selectedProposal.category}
                          </span>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Budget</label>
                          <p className="text-sm text-gray-900">${selectedProposal.budget.toLocaleString()}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Duration</label>
                          <p className="text-sm text-gray-900">{selectedProposal.duration}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Submitted</label>
                          <p className="text-sm text-gray-900">{new Date(selectedProposal.submissionDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Deadline</label>
                          <p className="text-sm text-gray-900">{new Date(selectedProposal.deadline).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Requirements</label>
                        <ul className="list-disc list-inside text-sm text-gray-900 space-y-1">
                          {selectedProposal.requirements.map((req: string, index: number) => (
                            <li key={index}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end space-x-3">
                      <Buttons
                        onClick={handleCloseDetails}
                        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Close
                      </Buttons>
                      <Buttons
                        onClick={() => {
                          handleCloseDetails();
                          handleEditProposal(selectedProposal);
                        }}
                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                      >
                        Edit Proposal
                      </Buttons>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Toast */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </DashboardLayout>
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}
