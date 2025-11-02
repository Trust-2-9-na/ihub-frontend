import React from 'react';
import { Clock, CheckCircle, XCircle, FileText } from 'lucide-react';
import { ProposalStatus } from '../../../types/proposal';

interface ProposalStatusBadgeProps {
  status: ProposalStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export default function ProposalStatusBadge({ 
  status, 
  size = 'md', 
  showIcon = true 
}: ProposalStatusBadgeProps) {
  const getStatusIcon = (status: ProposalStatus) => {
    const iconSize = size === 'sm' ? 14 : size === 'lg' ? 20 : 16;
    
    switch (status) {
      case "pending":
        return <Clock size={iconSize} className="text-yellow-600" />;
      case "approved":
        return <CheckCircle size={iconSize} className="text-green-600" />;
      case "rejected":
        return <XCircle size={iconSize} className="text-red-600" />;
      case "draft":
        return <FileText size={iconSize} className="text-gray-600" />;
      default:
        return <Clock size={iconSize} />;
    }
  };

  const getStatusColor = (status: ProposalStatus) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      case "draft":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-0.5 text-xs';
      case 'lg':
        return 'px-3 py-2 text-sm';
      default:
        return 'px-2.5 py-0.5 text-xs';
    }
  };

  return (
    <div className={`inline-flex items-center rounded-full font-medium border ${getStatusColor(status)} ${getSizeClasses()}`}>
      {showIcon && (
        <>
          {getStatusIcon(status)}
          <span className="ml-1 capitalize">{status}</span>
        </>
      )}
      {!showIcon && (
        <span className="capitalize">{status}</span>
      )}
    </div>
  );
}
