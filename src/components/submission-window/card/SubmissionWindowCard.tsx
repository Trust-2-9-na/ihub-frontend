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

export function SubmissionWindowCard({
  window,
  onSelectWindow,
  showSelectButton = false,
  selectedWindowId,
  compact = false
}: SubmissionWindowCardProps) {
  const isSelected = selectedWindowId === window.id;
  const timeRemaining = getTimeRemaining(window.deadline);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'upcoming':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'closed':
        return <XCircle className="w-5 h-5 text-gray-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'closed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  if (compact) {
    return (
      <div className={`bg-white border rounded-lg p-4 transition-all duration-200 ${
        isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {getStatusIcon(window.status)}
            <div>
              <h3 className="font-semibold text-gray-900">{window.title}</h3>
              <p className="text-sm text-gray-600">{window.school} • {window.program}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(window.status)}`}>
              {window.status}
            </span>
            {showSelectButton && onSelectWindow && (
              <Buttons
                onClick={() => onSelectWindow(window.id)}
                className={`px-3 py-1 text-sm ${
                  isSelected 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {isSelected ? 'Selected' : 'Select'}
              </Buttons>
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
            <School className="w-4 h-4" />
            <span>{window.school}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <GraduationCap className="w-4 h-4" />
            <span>{window.program}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>Start: {new Date(window.startDate).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>End: {new Date(window.deadline).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Time Remaining */}
        {window.status === 'active' && timeRemaining && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2 text-sm text-blue-700">
              <Clock className="w-4 h-4" />
              <span className="font-medium">
                {timeRemaining.isExpired ? 'Expired' : 
                 timeRemaining.days > 0 ? `${timeRemaining.days}d ${timeRemaining.hours}h remaining` :
                 timeRemaining.hours > 0 ? `${timeRemaining.hours}h ${timeRemaining.minutes}m remaining` :
                 `${timeRemaining.minutes}m remaining`}
              </span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <FileText className="w-4 h-4" />
              <span>Proposals: {window.proposalCount || 0}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>Students: {window.studentCount || 0}</span>
            </div>
          </div>
          
          {showSelectButton && onSelectWindow && (
            <Buttons
              onClick={() => onSelectWindow(window.id)}
              className={`px-4 py-2 ${
                isSelected 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isSelected ? 'Selected' : 'Select Window'}
            </Buttons>
          )}
        </div>
      </div>
    </div>
  );
}
