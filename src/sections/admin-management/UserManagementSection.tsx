import React, { useState } from 'react';
import { DataManagementSection, TableSection } from '../common';
import { User } from '../../types/user';

import { Buttons } from '../../components/buttons';
interface UserManagementSectionProps {
  users: User[];
  loading: boolean;
  error: string | null;
  stats: {
    total: number;
    active: number;
    pending: number;
    disabled: number;
  };
  filters: {
    searchTerm: string;
    roleFilter: string;
    statusFilter: string;
  };
  onFiltersChange: (filters: any) => void;
  onClearFilters: () => void;
  onAddUser: () => void;
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
  onToggleUserStatus: (userId: string, status: string) => void;
  onExportData: () => void;
  onRefresh: () => void;
}

export function UserManagementSection({
  users,
  loading,
  error,
  stats,
  filters,
  onFiltersChange,
  onClearFilters,
  onAddUser,
  onEditUser,
  onDeleteUser,
  onToggleUserStatus,
  onExportData,
  onRefresh
}: UserManagementSectionProps) {
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);

  const columns = [
    {
      key: 'username',
      label: 'Username',
      sortable: true,
      render: (value: string, user: User) => (
        <div className="flex items-center">
          <div className="h-10 w-10 flex-shrink-0">
            {user.image ? (
              <img className="h-10 w-10 rounded-full" src={user.image} alt={user.username} />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {user.firstName?.[0] || user.username[0].toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{user.username}</div>
            <div className="text-sm text-gray-500">{user.email}</div>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (value: string) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
          {value}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value: string) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'active' 
            ? 'bg-green-100 text-green-800'
            : value === 'pending'
            ? 'bg-yellow-100 text-yellow-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {value}
        </span>
      )
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (value: string) => (
        <div className="text-sm text-gray-900">
          {new Date(value).toLocaleDateString()}
        </div>
      )
    }
  ];

  const renderFilters = () => (
    <div className="bg-white shadow rounded-lg p-4 flex flex-wrap gap-4">
      <input
        type="text"
        placeholder="Search by name or email..."
        className="border rounded px-3 py-2 flex-grow"
        value={filters.searchTerm || ''}
        onChange={(e) => onFiltersChange({ ...filters, searchTerm: e.target.value })}
      />
      <select
        className="border rounded px-3 py-2"
        value={filters.roleFilter || 'all'}
        onChange={(e) => onFiltersChange({ ...filters, roleFilter: e.target.value })}
      >
        <option value="all">All Roles</option>
        <option value="student">Student</option>
        <option value="mentor">Mentor</option>
        <option value="supervisor">Supervisor</option>
        <option value="admin">Admin</option>
      </select>
      <select
        className="border rounded px-3 py-2"
        value={filters.statusFilter || 'all'}
        onChange={(e) => onFiltersChange({ ...filters, statusFilter: e.target.value })}
      >
        <option value="all">All Statuses</option>
        <option value="active">Active</option>
        <option value="pending">Pending</option>
        <option value="disabled">Disabled</option>
      </select>
      <Buttons onClick={onClearFilters} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
        Clear Filters
      </Buttons>
      <Buttons variant="contained" color="add"onClick={onRefresh} >
        Refresh
      </Buttons>
    </div>
  );

  const renderTable = () => (
    <TableSection
      data={users}
      columns={columns}
      selectable={true}
      selectedItems={selectedUsers}
      onSelectionChange={setSelectedUsers}
      actions={(user) => (
        <div className="flex space-x-2">
          <Buttons onClick={(e) => {
              e.stopPropagation();
              onEditUser(user);
            }}
            className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
          >
            Edit
          </Buttons>
          <Buttons onClick={(e) => {
              e.stopPropagation();
              onToggleUserStatus(user.id, user.status);
            }}
            className={`text-sm font-medium ${
              user.status === 'active' 
                ? 'text-yellow-600 hover:text-yellow-900' 
                : 'text-green-600 hover:text-green-900'
            }`}
          >
            {user.status === 'active' ? 'Disable' : 'Enable'}
          </Buttons>
          <Buttons onClick={(e) => {
              e.stopPropagation();
              onDeleteUser(user);
            }}
            className="text-red-600 hover:text-red-900 text-sm font-medium"
          >
            Delete
          </Buttons>
        </div>
      )}
    />
  );

  return (
    <DataManagementSection
      data={users}
      loading={loading}
      error={error}
      stats={stats}
      filters={filters}
      onFiltersChange={onFiltersChange}
      onClearFilters={onClearFilters}
      onAdd={onAddUser}
      onExport={onExportData}
      onRefresh={onRefresh}
      title="User Management"
      description="Manage all users, roles, and permissions across the platform"
      searchPlaceholder="Search by name or email..."
      renderFilters={renderFilters}
      renderTable={renderTable}
    />
  );
}
