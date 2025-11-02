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
  Users,
  GraduationCap,
  UserCheck,
  Building,
  Shield,
  Mail,
  Phone,
  Calendar
} from "lucide-react";

interface UserCardProps {
  user: User;
  onViewUser?: (user: User) => void;
  onEditUser?: (user: User) => void;
  variant?: 'default' | 'compact' | 'detailed';
  showActions?: boolean;
}

export function UserCard({ 
  user, 
  onViewUser,
  onEditUser,
  variant = 'default',
  showActions = true
}: UserCardProps) {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case "student":
        return <GraduationCap size={20} className="text-blue-600" />;
      case "mentor":
        return <UserCheck size={20} className="text-green-600" />;
      case "supervisor":
        return <Building size={20} className="text-purple-600" />;
      case "admin":
        return <Shield size={20} className="text-red-600" />;
      default:
        return <Users size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "disabled":
        return "bg-red-100 text-red-800 border-red-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "student":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "mentor":
        return "bg-green-100 text-green-800 border-green-200";
      case "supervisor":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "admin":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'compact':
        return 'p-4';
      case 'detailed':
        return 'p-6';
      default:
        return 'p-5';
    }
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow ${getVariantClasses()}`}>
      <div className="flex items-start space-x-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-lg font-medium text-blue-600">
              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className={`font-semibold text-gray-900 ${
                variant === 'compact' ? 'text-sm' : 'text-base'
              }`}>
                {user.firstName} {user.lastName}
              </h3>
              <p className={`text-gray-500 ${
                variant === 'compact' ? 'text-xs' : 'text-sm'
              }`}>
                @{user.username}
              </p>
            </div>
            
            {/* Status Badge */}
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(user.status)}`}>
              {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
            </span>
          </div>

          {/* Role */}
          <div className="mt-2 flex items-center">
            {getRoleIcon(user.role)}
            <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getRoleColor(user.role)}`}>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </span>
          </div>

          {/* Contact Info */}
          <div className="mt-3 space-y-1">
            <div className="flex items-center text-sm text-gray-600">
              <Mail size={14} className="mr-2" />
              <span className="truncate">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex items-center text-sm text-gray-600">
                <Phone size={14} className="mr-2" />
                <span>{user.phone}</span>
              </div>
            )}
            {user.lastLogin && (
              <div className="flex items-center text-sm text-gray-600">
                <Calendar size={14} className="mr-2" />
                <span>Last login: {new Date(user.lastLogin).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          {showActions && (onViewUser || onEditUser) && (
            <div className="mt-4 flex items-center space-x-2">
              {onViewUser && (
                <button
                  onClick={() => onViewUser(user)}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  View Details
                </button>
              )}
              {onEditUser && (
                <>
                  {onViewUser && <span className="text-gray-300">•</span>}
                  <button
                    onClick={() => onEditUser(user)}
                    className="text-sm text-green-600 hover:text-green-800 font-medium"
                  >
                    Edit
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
