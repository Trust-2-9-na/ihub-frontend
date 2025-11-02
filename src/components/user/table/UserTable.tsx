import React from 'react';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: string;
  lastLogin?: string;
  phone?: string;
  username?: string;
}
import { 
  Eye, 
  Edit, 
  UserX, 
  UserCheck2,
  Users,
  GraduationCap,
  UserCheck,
  Building,
  Shield
} from "lucide-react";
import { Buttons } from '../../buttons';

interface UserTableProps {
  users: User[];
  onViewUser: (user: User) => void;
  onEditUser?: (user: User) => void;
  onToggleUserStatus?: (userId: string, currentStatus: string) => void;
  loading?: boolean;
  selectable?: boolean;
  selectedUsers?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  viewOnly?: boolean; // For Operations Admin - view only mode
}

export function UserTable({ 
  users, 
  onViewUser, 
  onEditUser, 
  onToggleUserStatus,
  loading = false,
  selectable = false,
  selectedUsers = [],
  onSelectionChange,
  viewOnly = false
}: UserTableProps) {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case "student":
        return <GraduationCap size={16} className="text-blue-600" />;
      case "mentor":
        return <UserCheck size={16} className="text-green-600" />;
      case "supervisor":
        return <Building size={16} className="text-purple-600" />;
      case "admin":
        return <Shield size={16} className="text-red-600" />;
      default:
        return <Users size={16} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "disabled":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "student":
        return "bg-success/10 text-success border-success/20";
      case "mentor":
        return "bg-warning/10 text-warning border-warning/20";
      case "supervisor":
        return "bg-info/10 text-info border-info/20";
      case "admin":
        return "bg-error/10 text-error border-error/20";
      default:
        return "bg-background-tertiary text-text-tertiary border-border-secondary";
    }
  };

  const handleSelectUser = (userId: string) => {
    if (!onSelectionChange) return;
    
    const isSelected = selectedUsers.includes(userId);
    if (isSelected) {
      onSelectionChange(selectedUsers.filter(id => id !== userId));
    } else {
      onSelectionChange([...selectedUsers, userId]);
    }
  };

  const handleSelectAll = () => {
    if (!onSelectionChange) return;
    
    if (selectedUsers.length === users.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(users.map(user => user.id));
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg overflow-hidden">
        <div className="p-8">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/6"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg">
        <Users size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
        <p className="text-gray-600 mb-6">
          Try adjusting your search criteria or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              {selectable && (
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === users.length && users.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
              )}
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Name</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Title</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Role</th>
              <th className="px-6 py-3 text-right text-sm font-medium text-gray-900">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                {selectable && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => handleSelectUser(user.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                )}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600">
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
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {user.role === 'student' ? 'Student' : 
                       user.role === 'supervisor' ? 'Supervisor' :
                       user.role === 'mentor' ? 'Mentor' : 
                       user.role === 'admin' ? 'Administrator' : 'User'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {user.role === 'student' ? 'Academic Program' : 
                       user.role === 'supervisor' ? 'Faculty' :
                       user.role === 'mentor' ? 'Industry Expert' : 
                       user.role === 'admin' ? 'System Management' : 'General'}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                    {user.status === 'active' ? 'Active' : 
                     user.status === 'disabled' ? 'Inactive' : 
                     user.status === 'pending' ? 'Pending' : user.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {user.role === 'student' ? 'Student' : 
                     user.role === 'supervisor' ? 'Supervisor' :
                     user.role === 'mentor' ? 'Mentor' : 
                     user.role === 'admin' ? 'Administrator' : user.role}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => viewOnly ? onViewUser(user) : (onEditUser ? onEditUser(user) : onViewUser(user))}
                    className="text-indigo-600 hover:text-indigo-900 font-medium"
                  >
                    {viewOnly ? 'View' : 'Edit'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
