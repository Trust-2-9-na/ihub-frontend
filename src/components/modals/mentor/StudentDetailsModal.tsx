import React from 'react';
import { X } from 'lucide-react';
import { Student } from '../../../types/cohort';
import { Buttons } from '../../../components/buttons';

interface StudentDetailsModalProps {
  student: Student;
  onClose: () => void;
}

export default function StudentDetailsModal({ 
  student, 
  onClose 
}: StudentDetailsModalProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
              {student.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Student Details</h3>
              <p className="text-sm text-gray-600">{student.name}</p>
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
                  <p className="text-sm text-gray-900 mt-1">{student.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Email</p>
                  {student.email ? (
                    <a 
                      href={`mailto:${student.email}`}
                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors mt-1 inline-block"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {student.email}
                    </a>
                  ) : (
                    <p className="text-sm text-gray-400 mt-1">No email available</p>
                  )}
                </div>
                {student.cohortName && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Cohort</p>
                    <p className="text-sm text-gray-900 mt-1">{student.cohortName}</p>
                  </div>
                )}
                {student.specialization && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Specialization</p>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                      {student.specialization}
                    </span>
                  </div>
                )}
                {student.assignedAt && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Assigned At</p>
                    <p className="text-sm text-gray-900 mt-1">{formatDate(student.assignedAt)}</p>
                  </div>
                )}
                {student.assignedBy && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Assigned By</p>
                    <div className="mt-1">
                      <p className="text-sm text-gray-900">{student.assignedBy.name}</p>
                      {student.assignedBy.email ? (
                        <a 
                          href={`mailto:${student.assignedBy.email}`}
                          className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {student.assignedBy.email}
                        </a>
                      ) : (
                        <span className="text-sm text-gray-400">No email available</span>
                      )}
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                    student.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : student.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {student.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Proposals */}
            {student.proposals && student.proposals.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-md font-semibold text-gray-900 mb-4">Proposals ({student.proposals.length})</h4>
                <div className="space-y-3">
                  {student.proposals.map((proposal, index) => (
                    <div key={proposal.proposal_id || index} className="bg-white rounded-lg border border-gray-200 p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h5 className="text-sm font-semibold text-gray-900">{proposal.title}</h5>
                            <span className={`px-2 py-1 text-xs font-medium rounded ${
                              proposal.status === 'Approved' 
                                ? 'bg-green-100 text-green-800' 
                                : proposal.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {proposal.status}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-gray-600">
                              <span className="font-medium">Category:</span> {proposal.category}
                            </p>
                            <p className="text-xs text-gray-600">
                              <span className="font-medium">Proposal ID:</span> {proposal.proposal_id}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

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

