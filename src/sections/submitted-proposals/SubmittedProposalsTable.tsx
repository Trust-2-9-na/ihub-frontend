import React from 'react';
import { ProposalSubmission } from '../../types/proposal';
import { Buttons } from '../../components/buttons/index';

interface SubmittedProposalsTableProps {
  proposals: ProposalSubmission[];
  loading: boolean;
  onViewDetails: (proposal: ProposalSubmission) => void;
  onEditProposal: (proposal: ProposalSubmission) => void;
}

export default function SubmittedProposalsTable({ 
  proposals, 
  loading, 
  onViewDetails, 
  onEditProposal 
}: SubmittedProposalsTableProps) {
  // Debug logging
  console.log('📊 Table: Received proposals:', proposals);
  console.log('📊 Table: Number of proposals:', proposals.length);
  console.log('📊 Table: Loading state:', loading);
  console.log('📊 Table: First proposal:', proposals[0]);
  
  // Filter out drafts
  const nonDraftProposals = proposals.filter(p => p.status !== 'draft');
  console.log('📊 Table: Non-draft proposals:', nonDraftProposals.length);
  console.log('📊 Table: Non-draft proposals:', nonDraftProposals);

  if (loading && proposals.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading your proposals...</span>
      </div>
    );
  }

  if (nonDraftProposals.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No submitted proposals found</h3>
        <p className="text-gray-600 mb-6">You haven't submitted any proposals yet. Create your first proposal to get started.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Buttons
            onClick={() => window.location.href = '/dashboard/student/proposals'}
            variant="contained"
            color="primary"
            size="medium"
          >
            Create Your First Proposal
          </Buttons>
          <Buttons
            onClick={() => window.location.href = '/dashboard/student/application'}
            variant="contained"
            color="primary"
            size="medium"
          >
            Application Form
          </Buttons>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-100">
        <thead className="bg-gradient-to-r from-slate-50 via-gray-50 to-slate-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
              Proposal Details
            </th>
            <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
              Subfield
            </th>
            <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
              Window
            </th>
            <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
              Submitted
            </th>
            <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
              Reviewed
            </th>
            <th className="px-6 py-4 text-right text-sm font-bold text-slate-700 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {nonDraftProposals.map((proposal: ProposalSubmission, index: number) => (
            <tr key={proposal.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-4 shadow-sm">
                    <span className="text-white font-bold text-sm">
                      {proposal.title.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{proposal.title}</div>
                    <div className="text-xs text-gray-500">ID: #{proposal.id}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {proposal.subfield}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {proposal.windowTitle}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {new Date(proposal.submittedAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  proposal.status === 'approved' 
                    ? 'bg-green-100 text-green-800' 
                    : proposal.status === 'rejected'
                    ? 'bg-red-100 text-red-800'
                    : proposal.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                    proposal.status === 'approved' 
                      ? 'bg-green-400' 
                      : proposal.status === 'rejected'
                      ? 'bg-red-400'
                      : proposal.status === 'pending'
                      ? 'bg-yellow-400'
                      : 'bg-gray-400'
                  }`}></span>
                  {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {proposal.reviewedAt ? new Date(proposal.reviewedAt).toLocaleDateString() : '-'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex items-center justify-end space-x-2">
                  <Buttons
                    onClick={() => onViewDetails(proposal)}
                    variant="contained"
                    color="primary"
                    size="medium"
                  >
                    View
                  </Buttons>
                  {proposal.status === 'draft' && (
                    <Buttons
                      onClick={() => onEditProposal(proposal)}
                      variant="contained"
                      color="primary"
                      size="medium"
                    >
                      Edit
                    </Buttons>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
