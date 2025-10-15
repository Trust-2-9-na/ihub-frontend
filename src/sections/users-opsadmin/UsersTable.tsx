import React from 'react';
import { Users, RefreshCw, Eye, GraduationCap, Briefcase, User, Shield, X } from 'lucide-react';
import { Buttons } from '../../components/buttons/index';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: string;
  lastLogin?: string;
  department?: string;
  createdAt: string;
  year?: string;
  expertise?: string;
  cohort?: string;
  supervisor?: string;
  assignedCohorts?: string[];
  assignedStudents?: string[];
}

interface UsersTableProps {
  users: User[];
  loading: boolean;
  hasActiveFilters: boolean;
  onViewDetails: (user: User) => void;
  onCloseDetails: () => void;
  selectedUser: User | null;
  showDetailsModal: boolean;
}

export default function UsersTable({
  users,
  loading,
  hasActiveFilters,
  onViewDetails,
  onCloseDetails,
  selectedUser,
  showDetailsModal
}: UsersTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'student': return 'bg-blue-100 text-blue-800';
      case 'supervisor': return 'bg-purple-100 text-purple-800';
      case 'mentor': return 'bg-orange-100 text-orange-800';
      case 'admin': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'student': return <GraduationCap size={16} />;
      case 'supervisor': return <Briefcase size={16} />;
      case 'mentor': return <User size={16} />;
      case 'admin': return <Shield size={16} />;
      default: return <User size={16} />;
    }
  };

  return (
    <>
      {/* Users Table */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Users</h3>
          <p className="text-sm text-gray-500 mt-1">View all user accounts and their information</p>
        </div>
        
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-flex items-center">
              <RefreshCw className="animate-spin h-5 w-5 text-blue-600 mr-2" />
              <span className="text-gray-600">Loading users...</span>
            </div>
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-500 mb-4">
              {hasActiveFilters 
                ? 'Try adjusting your search criteria or filters'
                : 'No users are currently available'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-600">
                              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                        {getRoleIcon(user.role)}
                        <span className="ml-1 capitalize">{user.role}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Buttons
                        onClick={() => onViewDetails(user)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye size={16} />
                      </Buttons>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">User Details</h3>
                <Buttons onClick={onCloseDetails} variant="text">
                  <X size={20} />
                </Buttons>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-16 w-16">
                    <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-lg font-medium text-blue-600">
                        {selectedUser.firstName.charAt(0)}{selectedUser.lastName.charAt(0)}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-lg font-semibold text-gray-900">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </h4>
                    <p className="text-gray-600">{selectedUser.email}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(selectedUser.role)}`}>
                      {getRoleIcon(selectedUser.role)}
                      <span className="ml-1 capitalize">{selectedUser.role}</span>
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedUser.status)}`}>
                      {selectedUser.status}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <p className="text-sm text-gray-900">{selectedUser.department}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Created</label>
                    <p className="text-sm text-gray-900">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Last Login</label>
                    <p className="text-sm text-gray-900">
                      {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleDateString() : 'Never'}
                    </p>
                  </div>
                  {selectedUser.year && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Year</label>
                      <p className="text-sm text-gray-900">{selectedUser.year}</p>
                    </div>
                  )}
                  {selectedUser.expertise && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Expertise</label>
                      <p className="text-sm text-gray-900">{selectedUser.expertise}</p>
                    </div>
                  )}
                </div>
                
                {(selectedUser.cohort || selectedUser.supervisor || selectedUser.assignedCohorts || selectedUser.assignedStudents) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Assignments</label>
                    <div className="bg-gray-50 rounded-lg p-3">
                      {selectedUser.cohort && (
                        <div className="text-sm text-gray-900 mb-1">
                          <strong>Cohort:</strong> {selectedUser.cohort}
                        </div>
                      )}
                      {selectedUser.supervisor && (
                        <div className="text-sm text-gray-900 mb-1">
                          <strong>Supervisor:</strong> {selectedUser.supervisor}
                        </div>
                      )}
                      {selectedUser.assignedCohorts && (
                        <div className="text-sm text-gray-900 mb-1">
                          <strong>Assigned Cohorts:</strong> {selectedUser.assignedCohorts.join(', ')}
                        </div>
                      )}
                      {selectedUser.assignedStudents && (
                        <div className="text-sm text-gray-900">
                          <strong>Assigned Students:</strong> {selectedUser.assignedStudents.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-6 flex justify-end">
                <Buttons
                  onClick={onCloseDetails}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Close
                </Buttons>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
