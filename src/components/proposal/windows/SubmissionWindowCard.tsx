import React from 'react';
import { ProposalWindow as StudentSubmissionWindow, getTimeRemaining } from '../../../lib/api/windows';
import { Buttons } from '../../buttons';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  FileText,
  Users,
  School,
  GraduationCap
} from 'lucide-react';

interface SubmissionWindowCardProps {
  window: StudentSubmissionWindow;
  onSelectWindow?: (windowId: string) => void;
  showSelectButton?: boolean;
  selectedWindowId?: string;
  compact?: boolean;
}

export default function SubmissionWindowCard({
  window,
  onSelectWindow,
  showSelectButton = false,
  selectedWindowId,
  compact = false
}: SubmissionWindowCardProps) {
  const timeRemaining = getTimeRemaining(window.deadline);
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle size={20} className="text-green-600" />;
      case 'upcoming':
        return <Clock size={20} className="text-blue-600" />;
      case 'closed':
        return <XCircle size={20} className="text-red-600" />;
      default:
        return <AlertCircle size={20} className="text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'closed':
        return 'bg-red-100 text-red-800 border-red-200';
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

  const formatTimeRemaining = () => {
    if (timeRemaining.isExpired) {
      return 'Expired';
    }
    
    if (timeRemaining.days > 0) {
      return `${timeRemaining.days}d ${timeRemaining.hours}h remaining`;
    } else if (timeRemaining.hours > 0) {
      return `${timeRemaining.hours}h ${timeRemaining.minutes}m remaining`;
    } else {
      return `${timeRemaining.minutes}m remaining`;
    }
  };

  const isSelected = selectedWindowId === window.id;
  const canSubmit = window.status === 'active' && !timeRemaining.isExpired;

  if (compact) {
    return (
      <div 
        className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
          isSelected 
            ? 'border-blue-500 bg-blue-50' 
            : canSubmit 
              ? 'border-gray-200 hover:border-gray-300 hover:shadow-md' 
              : 'border-gray-200 bg-gray-50 opacity-75'
        }`}
        onClick={() => onSelectWindow?.(window.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {getStatusIcon(window.status)}
            <div>
              <h3 className="font-medium text-gray-900">{window.title}</h3>
              <p className="text-sm text-gray-500">
                {formatDate(window.startDate)} - {formatDate(window.deadline)}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(window.status)}`}>
              {window.status}
            </span>
            {window.status === 'active' && (
              <p className="text-xs text-gray-500 mt-1">{formatTimeRemaining()}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border rounded-lg shadow-sm transition-all duration-200 ${
      isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
    }`}>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            {getStatusIcon(window.status)}
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{window.title}</h3>
              {window.description && (
                <p className="text-sm text-gray-600 mt-1">{window.description}</p>
              )}
            </div>
          </div>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(window.status)}`}>
            {window.status}
          </span>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Calendar size={16} />
            <span>
              <strong>Start:</strong> {formatDate(window.startDate)}
            </span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Clock size={16} />
            <span>
              <strong>Deadline:</strong> {formatDate(window.deadline)}
            </span>
          </div>
          
          {window.school && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <School size={16} />
              <span>
                <strong>School:</strong> {window.school}
              </span>
            </div>
          )}
          
          {window.program && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <GraduationCap size={16} />
              <span>
                <strong>Program:</strong> {window.program}
              </span>
            </div>
          )}
        </div>

        {/* Time Remaining */}
        {window.status === 'active' && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <Clock size={16} className="text-green-600" />
              <span className="text-sm font-medium text-green-800">
                {formatTimeRemaining()}
              </span>
            </div>
          </div>
        )}

        {/* Requirements */}
        {window.requirements && window.requirements.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Requirements:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              {window.requirements.map((requirement, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <FileText size={14} className="text-gray-400" />
                  <span>{requirement}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        {showSelectButton && (
          <div className="flex justify-end">
            <Buttons
              onClick={() => onSelectWindow?.(window.id)}
              disabled={!canSubmit}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                canSubmit
                  ? isSelected
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isSelected ? 'Selected' : canSubmit ? 'Select Window' : 'Window Closed'}
            </Buttons>
          </div>
        )}
      </div>
    </div>
  );
}
