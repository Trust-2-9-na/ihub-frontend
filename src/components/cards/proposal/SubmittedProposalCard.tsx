import React from 'react';
import { ProposalSubmission } from '../../../types/proposal';

import { Buttons } from '../../buttons/index';
interface SubmittedProposalCardProps {
  proposal: ProposalSubmission;
  onViewDetails: (proposal: ProposalSubmission) => void;
  onEdit?: (proposal: ProposalSubmission) => void;
  onDelete?: (proposal: ProposalSubmission) => void;
}

export default function SubmittedProposalCard({ 
  proposal, 
  onViewDetails, 
  onEdit, 
  onDelete 
}: SubmittedProposalCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { 
        color: 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border border-yellow-200', 
        label: 'Pending',
        icon: (
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        )
      },
      approved: { 
        color: 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200', 
        label: 'Approved',
        icon: (
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        )
      },
      rejected: { 
        color: 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200', 
        label: 'Rejected',
        icon: (
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        )
      },
      draft: { 
        color: 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 border border-gray-200', 
        label: 'Draft',
        icon: (
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
          </svg>
        )
      }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        {config.icon}
        <span className="ml-1">{config.label}</span>
      </span>
    );
  };

  const canEdit = proposal.status === 'draft';
  const canDelete = proposal.status === 'draft';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">
                {proposal.title.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-card-title font-semibold text-gray-900">{proposal.title}</h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-helper text-gray-500">Subfield</span>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200">
                  {proposal.subfield}
                </span>
              </div>
            </div>
          </div>
          
          <p className="text-body text-gray-600 mb-4 line-clamp-2">{proposal.abstract}</p>
          
          <div className="flex items-center space-x-6 text-small text-gray-500 mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-md">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span>Window: {proposal.windowTitle}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-md">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span>Submitted: {formatDate(proposal.submittedAt)}</span>
            </div>
          </div>
        </div>
        <div className="ml-4">
          {getStatusBadge(proposal.status)}
        </div>
      </div>

      {/* Review Information */}
      {proposal.status !== 'draft' && proposal.reviewedAt && (
        <div className="mb-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between text-small">
            <div className="flex items-center text-gray-600">
              <div className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-md mr-2">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span>Reviewed: {formatDate(proposal.reviewedAt)}</span>
              {proposal.reviewedBy && (
                <span className="ml-2 text-gray-700 font-medium">by {proposal.reviewedBy}</span>
              )}
            </div>
          </div>
          {proposal.feedback && (
            <div className="mt-3 text-small text-gray-700">
              <strong>Feedback:</strong> {proposal.feedback}
            </div>
          )}
        </div>
      )}

      {/* Files */}
      {proposal.files && proposal.files.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center text-small text-gray-600 mb-2">
            <div className="p-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-md mr-2">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span>Attachments ({proposal.files.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {proposal.files.map((file, index) => (
              <span key={index} className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 text-xs rounded-full border border-gray-300">
                {file.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="text-small text-gray-500">
          <span>Budget: {proposal.budget}</span>
          <span className="mx-2">•</span>
          <span>Timeline: {proposal.timeline}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Buttons onClick={() => onViewDetails(proposal)}
            className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            View
          </Buttons>
          {canEdit && onEdit && (
            <Buttons onClick={() => onEdit(proposal)}
              className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </Buttons>
          )}
          {canDelete && onDelete && (
            <Buttons onClick={() => onDelete(proposal)}
              className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 hover:shadow-md"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete
            </Buttons>
          )}
        </div>
      </div>
    </div>
  );
}
