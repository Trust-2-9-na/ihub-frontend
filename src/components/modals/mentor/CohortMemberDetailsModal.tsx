import React from 'react';
import { X } from 'lucide-react';
import { Buttons } from '../../../components/buttons';

interface CohortMemberDetailsModalProps {
  member: {
    id: string;
    name: string;
    email: string;
    role: 'Supervisor' | 'Mentor' | 'Student';
    status?: string;
    assignedAt?: string;
  };
  onClose: () => void;
}

export default function CohortMemberDetailsModal({ 
  member, 
  onClose 
}: CohortMemberDetailsModalProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Supervisor':
        return 'bg-purple-100 text-purple-800';
      case 'Mentor':
        return 'bg-blue-100 text-blue-800';
      case 'Student':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg ${
              member.role === 'Supervisor' ? 'bg-gradient-to-r from-purple-500 to-purple-600' :
              member.role === 'Mentor' ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
              'bg-gradient-to-r from-green-500 to-green-600'
            }`}>
              {getInitials(member.name)}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{member.role} Details</h3>
              <p className="text-sm text-gray-600">{member.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Basic Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Full Name</p>
                  <p className="text-sm text-gray-900 mt-1">{member.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Email</p>
                  {member.email ? (
                    <a 
                      href={`mailto:${member.email}`}
                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors mt-1 inline-block"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {member.email}
                    </a>
                  ) : (
                    <p className="text-sm text-gray-400 mt-1">No email available</p>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Role</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${getRoleColor(member.role)}`}>
                    {member.role}
                  </span>
                </div>
                {member.assignedAt && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Assigned At</p>
                    <p className="text-sm text-gray-900 mt-1">{formatDate(member.assignedAt)}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                    member.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {member.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end">
          <Buttons
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Close
          </Buttons>
        </div>
      </div>
    </div>
  );
}

