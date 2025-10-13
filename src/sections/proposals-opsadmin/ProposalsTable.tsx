import React from 'react';
import { ClipboardList, RefreshCw, Eye, CheckCircle, XCircle, Clock, FileText, Ban } from 'lucide-react';
import { Buttons } from '../../components/buttons/index';

interface Proposal {
  id: string;
  title: string;
  description: string;
  student: {
    name: string;
    year: string;
  };
  category: string;
  submissionDate: string;
  status: string;
}

interface ProposalsTableProps {
  proposals: Proposal[];
  loading: boolean;
  hasActiveFilters: boolean;
  onViewDetails: (proposal: Proposal) => void;
  onApproveProposal: (proposalId: string) => void;
  onRejectProposal: (proposalId: string) => void;
}

export default function ProposalsTable({
  proposals,
  loading,
  hasActiveFilters,
  onViewDetails,
  onApproveProposal,
  onRejectProposal
}: ProposalsTableProps) {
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

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Proposals</h3>
        <p className="text-sm text-gray-500 mt-1">Manage all proposal submissions and their status</p>
      </div>

      {loading ? (
        <div className="p-8 text-center">
          <div className="inline-flex items-center">
            <RefreshCw className="animate-spin h-5 w-5 text-blue-600 mr-2" />
            <span className="text-gray-600">Loading proposals...</span>
          </div>
        </div>
      ) : proposals.length === 0 ? (
        <div className="p-8 text-center">
          <ClipboardList size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No proposals found</h3>
          <p className="text-gray-500 mb-4">
            {hasActiveFilters
              ? 'Try adjusting your search criteria or filters'
              : 'No proposals are currently available'
            }
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Proposal</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {proposals.map((proposal) => (
                <tr key={proposal.id} className="hover:bg-gray-50">
                  {/* Proposal */}
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{proposal.title}</div>
                      <div className="text-sm text-gray-500 max-w-xs truncate">{proposal.description}</div>
                    </div>
                  </td>

                  {/* Student */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-xs font-medium text-blue-600">
                            {proposal.student.name.split(' ').map((n: string) => n[0]).join('')}
                          </span>
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{proposal.student.name}</div>
                        <div className="text-sm text-gray-500">{proposal.student.year}</div>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {proposal.category}
                    </span>
                  </td>

                  {/* Submitted */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(proposal.submissionDate).toLocaleDateString()}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(proposal.status)}`}>
                      {getStatusIcon(proposal.status)}
                      <span className="ml-1 capitalize">{proposal.status}</span>
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Buttons
                        onClick={() => onViewDetails(proposal)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye size={16} />
                      </Buttons>

                      {proposal.status === 'pending' && (
                        <>
                          <Buttons
                            onClick={() => onApproveProposal(proposal.id)}
                            className="text-green-600 hover:text-green-900"
                          >
                            <CheckCircle size={16} />
                          </Buttons>
                          <Buttons
                            onClick={() => onRejectProposal(proposal.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <XCircle size={16} />
                          </Buttons>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
