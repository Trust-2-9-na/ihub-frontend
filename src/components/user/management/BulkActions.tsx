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
import { Buttons } from '../../buttons';
import { 
  UserPlus, 
  UserMinus, 
  Mail, 
  Download, 
  Upload,
  Trash2,
  Edit,
  Eye
} from 'lucide-react';

interface BulkActionsProps {
  selectedUsers: string[];
  users: User[];
  onBulkAction: (action: string, userIds: string[]) => void;
  loading?: boolean;
}

export function BulkActions({ 
  selectedUsers, 
  users,
  onBulkAction,
  loading = false 
}: BulkActionsProps) {
  const selectedCount = selectedUsers.length;
  const selectedUsersData = users.filter(user => selectedUsers.includes(user.id));

  const handleBulkAction = (action: string) => {
    onBulkAction(action, selectedUsers);
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'activate':
        return <UserPlus size={16} />;
      case 'deactivate':
        return <UserMinus size={16} />;
      case 'email':
        return <Mail size={16} />;
      case 'export':
        return <Download size={16} />;
      case 'delete':
        return <Trash2 size={16} />;
      default:
        return <Edit size={16} />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'activate':
        return 'text-green-600 hover:text-green-800';
      case 'deactivate':
        return 'text-yellow-600 hover:text-yellow-800';
      case 'email':
        return 'text-blue-600 hover:text-blue-800';
      case 'export':
        return 'text-purple-600 hover:text-purple-800';
      case 'delete':
        return 'text-red-600 hover:text-red-800';
      default:
        return 'text-gray-600 hover:text-gray-800';
    }
  };

  if (selectedCount === 0) {
    return null;
  }

  const bulkActions = [
    { key: 'activate', label: 'Activate Users', disabled: selectedUsersData.every(u => u.status === 'active') },
    { key: 'deactivate', label: 'Deactivate Users', disabled: selectedUsersData.every(u => u.status === 'disabled') },
    { key: 'email', label: 'Send Email', disabled: false },
    { key: 'export', label: 'Export Data', disabled: false },
    { key: 'delete', label: 'Delete Users', disabled: false }
  ];

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Eye size={20} className="text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              {selectedCount} user{selectedCount !== 1 ? 's' : ''} selected
            </span>
          </div>
          
          <div className="text-sm text-blue-700">
            {selectedUsersData.map(user => `${user.firstName} ${user.lastName}`).join(', ')}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {bulkActions.map((action) => (
            <Buttons
              key={action.key}
              onClick={() => handleBulkAction(action.key)}
              disabled={action.disabled || loading}
              className={`px-3 py-2 text-sm font-medium rounded-lg border border-blue-300 bg-white hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed ${getActionColor(action.key)}`}
            >
              {getActionIcon(action.key)}
              <span className="ml-1">{action.label}</span>
            </Buttons>
          ))}
        </div>
      </div>
    </div>
  );
}
