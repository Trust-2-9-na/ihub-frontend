import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import { Header, Statistics, Filters, ProposalsTable } from '../../../../../sections/proposals-opsadmin';
import { adminProposalApi } from '../../../../../lib/api/proposals';
import { ProposalSubmission, ProposalFilters } from '../../../../../types/proposal';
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

// Helper function to transform API proposal to display format
const transformProposalForDisplay = (apiProposal: ProposalSubmission) => {
  return {
    id: apiProposal.id,
    title: apiProposal.title,
    description: apiProposal.abstract || '',
    student: {
      id: apiProposal.studentId,
      name: apiProposal.submitted_by || 'Unknown Student',
      email: '', // Not available in API response
      year: 'Unknown' // Not available in API response
    },
    supervisor: {
      id: '', // Not available in API response
      name: 'Unknown Supervisor', // Not available in API response
      email: '' // Not available in API response
    },
    status: apiProposal.status,
    submissionDate: apiProposal.submittedAt || apiProposal.createdAt,
    deadline: apiProposal.windowTitle || 'No deadline set',
    cohort: apiProposal.windowTitle || 'No cohort assigned',
    category: apiProposal.category || 'General',
    budget: 0, // Not available in API response
    duration: 'Unknown', // Not available in API response
    requirements: apiProposal.files?.map(file => file.name) || []
  };
};

export default function OperationsAdminProposalsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [proposals, setProposals] = useState<any[]>([]);
  const [apiProposals, setApiProposals] = useState<ProposalSubmission[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Debug logging (development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('OperationsAdminProposalsPage - User:', user);
    console.log('OperationsAdminProposalsPage - User adminType:', user?.adminType);
    console.log('OperationsAdminProposalsPage - User role:', user?.role);
  }

  // Fetch proposals from API
  const fetchProposals = async (page?: number, size?: number, filters?: ProposalFilters) => {
    setLoading(true);
    setError(null);
    
    const targetPage = page ?? currentPage;
    const targetPageSize = size ?? pageSize;
    
    try {
      console.log('🔍 Fetching admin proposals with pagination:', { page: targetPage, pageSize: targetPageSize, filters });
      
      const response = await adminProposalApi.getProposals(targetPage, targetPageSize, filters);
      
      if (response.success && response.data) {
        console.log('✅ Successfully fetched proposals:', response.data);
        setApiProposals(response.data);
        
        // Transform API data to display format
        const transformedProposals = response.data.map(transformProposalForDisplay);
        setProposals(transformedProposals);
        
        // Update pagination state
        setCurrentPage(targetPage);
        setPageSize(targetPageSize);
        
        // Note: You may need to get total count from API response if available
        // For now, we'll use the length of current data
        setTotalCount(response.data.length);
        
        setToast({ 
          message: `Successfully loaded ${response.data.length} proposals`, 
          type: 'success' 
        });
      } else {
        throw new Error(response.message || 'Failed to fetch proposals');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch proposals';
      console.error('❌ Error fetching proposals:', errorMessage);
      setError(errorMessage);
      setToast({ 
        message: `Error: ${errorMessage}`, 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Load proposals on component mount
  useEffect(() => {
    fetchProposals();
  }, []);

  // Handle filter changes
  useEffect(() => {
    const filters: ProposalFilters = {};
    
    if (statusFilter !== 'all') {
      filters.status = statusFilter as any;
    }
    
    if (categoryFilter !== 'all') {
      // Note: ProposalFilters doesn't have category field, we'll filter client-side
      // You may need to add category to ProposalFilters interface or use search
      filters.search = categoryFilter;
    }
    
    if (searchTerm) {
      // Note: The API might not support text search, so we'll filter client-side
      // You may need to implement server-side search in your backend
    }
    
    // Reset to first page when filters change
    fetchProposals(1, pageSize, filters);
  }, [statusFilter, categoryFilter]);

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

  const handleApproveProposal = async (proposalId: string) => {
    try {
      setLoading(true);
      console.log(`🔍 Approving proposal ${proposalId}`);
      
      // Find the proposal to get cohort information
      const proposal = apiProposals.find(p => p.id === proposalId);
      const cohortName = proposal?.windowTitle || 'NET'; // Default to NET if no cohort info
      
      const response = await adminProposalApi.approveProposal(proposalId, {
        comments: 'Proposal approved by Operations Admin',
        decision: 'Approved',
        cohort_name: cohortName
      });
      
      if (response.success) {
        // Update local state
        setProposals(prev => prev.map(p =>
          p.id === proposalId
            ? { ...p, status: 'approved' }
            : p
        ));
        setApiProposals(prev => prev.map(p =>
          p.id === proposalId
            ? { ...p, status: 'approved' }
            : p
        ));
        setToast({ message: 'Proposal approved successfully', type: 'success' });
      } else {
        throw new Error(response.message || 'Failed to approve proposal');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to approve proposal';
      console.error('❌ Error approving proposal:', errorMessage);
      setToast({ message: `Error: ${errorMessage}`, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleRejectProposal = async (proposalId: string) => {
    try {
      setLoading(true);
      console.log(`🔍 Rejecting proposal ${proposalId}`);
      
      // Find the proposal to get cohort information
      const proposal = apiProposals.find(p => p.id === proposalId);
      const cohortName = proposal?.windowTitle || 'NET'; // Default to NET if no cohort info
      
      const response = await adminProposalApi.declineProposal(proposalId, {
        comments: 'Proposal rejected by Operations Admin',
        decision: 'Rejected',
        cohort_name: cohortName
      });
      
      if (response.success) {
        // Update local state
        setProposals(prev => prev.map(p =>
          p.id === proposalId
            ? { ...p, status: 'rejected' }
            : p
        ));
        setApiProposals(prev => prev.map(p =>
          p.id === proposalId
            ? { ...p, status: 'rejected' }
            : p
        ));
        setToast({ message: 'Proposal rejected', type: 'info' });
      } else {
        throw new Error(response.message || 'Failed to reject proposal');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reject proposal';
      console.error('❌ Error rejecting proposal:', errorMessage);
      setToast({ message: `Error: ${errorMessage}`, type: 'error' });
    } finally {
      setLoading(false);
    }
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
    router.push(`/dashboard/admin/operations/proposals/${proposal.id}`);
  };

  const handleRefresh = async () => {
    await fetchProposals(currentPage, pageSize);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1) {
      fetchProposals(newPage, pageSize);
    }
  };

  const handlePageSizeChange = (newPageSize: number) => {
    if (newPageSize > 0) {
      fetchProposals(1, newPageSize); // Reset to first page when changing page size
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setCategoryFilter('all');
    // Reset to first page when clearing filters
    fetchProposals(1, pageSize);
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
          <div className="space-y-6 p-6">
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

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <XCircle className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error Loading Proposals</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{error}</p>
                      <button
                        onClick={() => fetchProposals()}
                        className="mt-2 text-sm font-medium text-red-600 hover:text-red-500"
                      >
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <ProposalsTable
              proposals={filteredProposals}
              loading={loading}
              hasActiveFilters={hasActiveFilters}
              onViewDetails={handleViewDetails}
              onApproveProposal={handleApproveProposal}
              onRejectProposal={handleRejectProposal}
            />

            {/* Pagination Controls */}
            {proposals.length > 0 && (
              <div className="bg-white shadow rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-700">Page size:</label>
                    <select
                      value={pageSize}
                      onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                      className="border border-gray-300 rounded-md px-2 py-1 text-sm"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage <= 1}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    
                    <span className="text-sm text-gray-700">
                      Page {currentPage} of {Math.ceil(totalCount / pageSize) || 1}
                    </span>
                    
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage >= Math.ceil(totalCount / pageSize)}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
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
