import React from 'react';
import { Eye, CheckCircle, XCircle, Clock, FileText, User, Calendar, AlertCircle } from 'lucide-react';
import { WindowWithProposals, ProposalReview, ReviewDecision } from '../../../types/proposalReview';

import { Buttons } from '../../buttons/index';
interface ReviewFormTableProps {
  title: string;
  windows: WindowWithProposals[];
  onReviewProposal: (proposalId: string, decision: ReviewDecision) => Promise<boolean>;
  onViewProposal: (proposal: ProposalReview) => void;
  loading?: boolean;
}

export default function ReviewFormTable({ 
  title, 
  windows, 
  onReviewProposal, 
  onViewProposal, 
  loading: boolean = false 
}: ReviewFormTableProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleQuickApprove = async (proposal: ProposalReview) => {
    const decision: ReviewDecision = {
      proposalId: proposal.id,
      decision: 'approved',
      feedback: 'Approved by supervisor',
      reviewerId: 'current-user' // This should come from auth context
    };
    await onReviewProposal(proposal.id, decision);
  };

  const handleQuickReject = async (proposal: ProposalReview) => {
    const decision: ReviewDecision = {
      proposalId: proposal.id,
      decision: 'rejected',
      feedback: 'Rejected by supervisor',
      reviewerId: 'current-user' // This should come from auth context
    };
    await onReviewProposal(proposal.id, decision);
  };

  if (windows.length === 0) {
    return (
      <div className="relative overflow-hidden bg-white shadow-2xl rounded-2xl border border-gray-100">
        <div className="p-8 text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-gray-400 to-gray-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No {title.toLowerCase()}</h3>
          <p className="text-gray-600">No proposals available in this category.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-white shadow-2xl rounded-2xl border border-gray-100">
      {/* Table Header */}
      <div className="bg-gradient-to-r from-gray-50 via-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-600">
                {windows.reduce((total, window) => total + window.proposals.length, 0)} proposal{windows.reduce((total, window) => total + window.proposals.length, 0) !== 1 ? 's' : ''} across {windows.length} window{windows.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span>Live Data</span>
          </div>
        </div>
      </div>

      {/* Windows and Proposals */}
      <div className="divide-y divide-gray-200">
        {windows.map((window) => (
          <div key={window.windowId} className="p-6">
            {/* Window Header */}
            <div className="mb-4 pb-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg shadow-lg">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">{window.windowTitle}</h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>Start: {formatDate(window.startDate)}</span>
                      <span>Deadline: {formatDate(window.deadline)}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        window.status === 'active' ? 'bg-green-100 text-green-800' :
                        window.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {window.status.charAt(0).toUpperCase() + window.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {window.stats.total} total • {window.stats.pending} pending • {window.stats.approved} approved • {window.stats.rejected} rejected
                </div>
              </div>
            </div>

            {/* Proposals Table */}
            {window.proposals.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No proposals in this window</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                          <span>Proposal</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                          <span>Student</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                          <span>Status</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                          <span>Submitted</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                          <span>Actions</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {window.proposals.map((proposal) => (
                      <tr key={proposal.id} className="group hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200">
                        <td className="px-4 py-4">
                          <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                                <FileText className="w-5 h-5 text-white" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="text-sm font-semibold text-gray-900 group-hover:text-gray-800 transition-colors duration-200">
                                {proposal.title}
                              </h5>
                              <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                {proposal.abstract}
                              </p>
                              <div className="mt-2">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  {proposal.subfield}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                                <User className="w-4 h-4 text-white" />
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{proposal.studentName}</p>
                              <p className="text-xs text-gray-600">{proposal.studentEmail}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(proposal.status)}
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(proposal.status)}`}>
                              {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-900">
                            {formatDate(proposal.submittedAt)}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center space-x-2">
                            <Buttons onClick={() => onViewProposal(proposal)}
                              className="group inline-flex items-center px-3 py-2 text-xs font-medium text-blue-700 bg-blue-100 rounded-lg hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                            >
                              <Eye className="w-4 h-4 mr-1 group-hover:scale-110 transition-transform duration-200" />
                              Review
                            </Buttons>
                            
                            {proposal.status === 'pending' && (
                              <>
                                <Buttons onClick={() => handleQuickApprove(proposal)}
                                  className="group inline-flex items-center px-3 py-2 text-xs font-medium text-green-700 bg-green-100 rounded-lg hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200"
                                >
                                  <CheckCircle className="w-4 h-4 mr-1 group-hover:scale-110 transition-transform duration-200" />
                                  Approve
                                </Buttons>
                                <Buttons onClick={() => handleQuickReject(proposal)}
                                  className="group inline-flex items-center px-3 py-2 text-xs font-medium text-red-700 bg-red-100 rounded-lg hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all duration-200"
                                >
                                  <XCircle className="w-4 h-4 mr-1 group-hover:scale-110 transition-transform duration-200" />
                                  Reject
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
        ))}
      </div>
    </div>
  );
}
