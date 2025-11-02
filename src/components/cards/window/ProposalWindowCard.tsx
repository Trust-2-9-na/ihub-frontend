import React from 'react';
import { ProposalWindow } from '../../../types/window';

import { Buttons } from '../../buttons/index';
interface ProposalWindowCardProps {
  window: ProposalWindow;
  onSubmitProposal: (window: ProposalWindow) => void;
}

export default function ProposalWindowCard({ window, onSubmitProposal }: ProposalWindowCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { 
        color: 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200', 
        label: 'Active',
        icon: (
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        )
      },
      upcoming: { 
        color: 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200', 
        label: 'Upcoming',
        icon: (
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        )
      },
      expired: { 
        color: 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200', 
        label: 'Expired',
        icon: (
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        )
      },
      inactive: { 
        color: 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 border border-gray-200', 
        label: 'Inactive',
        icon: (
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        )
      }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        {config.icon}
        <span className="ml-1">{config.label}</span>
      </span>
    );
  };

  const isWindowActive = () => {
    const now = new Date();
    const startDate = new Date(window.startDate);
    const deadline = new Date(window.deadline);
    
    return now >= startDate && now <= deadline && window.status === 'active';
  };

  const canSubmit = isWindowActive();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">
                {window.title.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-card-title font-semibold text-gray-900">{window.title}</h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-helper text-gray-500">Created by</span>
                <span className="text-body font-medium text-gray-700">{window.createdBy}</span>
              </div>
            </div>
          </div>
          
          {window.description && (
            <p className="text-body text-gray-600 mb-4 line-clamp-2">{window.description}</p>
          )}
          
          <div className="flex items-center space-x-6 text-small text-gray-500 mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-md">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span>Starts: {formatDate(window.startDate)}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-md">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span>Deadline: {formatDate(window.deadline)}</span>
            </div>
          </div>
        </div>
        <div className="ml-4">
          {getStatusBadge(window.status)}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="text-small text-gray-500">
          <span>Max Submissions: {window.maxSubmissions || 'Unlimited'}</span>
        </div>
        <div className="flex items-center space-x-3">
          {canSubmit ? (
            <Buttons onClick={() => onSubmitProposal(window)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Submit Proposal
            </Buttons>
          ) : (
            <div className="text-small text-gray-500 px-3 py-2 bg-gray-100 rounded-xl">
              {window.status === 'upcoming' ? 'Not yet open' : 'Submission closed'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
