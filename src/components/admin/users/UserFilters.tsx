import React from "react";
import { Search } from "lucide-react";
import { UserFilters as UserFiltersType } from "../../../types/user";

interface UserFiltersProps {
  filters: UserFiltersType;
  onFiltersChange: (filters: UserFiltersType) => void;
}

export default function UserFilters({ filters, onFiltersChange }: UserFiltersProps) {
  const handleSearchChange = (searchTerm: string) => {
    onFiltersChange({ ...filters, searchTerm });
  };

  const handleRoleFilterChange = (roleFilter: "all" | "student" | "mentor" | "supervisor" | "admin") => {
    onFiltersChange({ ...filters, roleFilter });
  };

  const handleStatusFilterChange = (statusFilter: "all" | "active" | "disabled" | "pending") => {
    onFiltersChange({ ...filters, statusFilter });
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or username..."
              value={filters.searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="flex gap-3">
          <select
            value={filters.roleFilter}
            onChange={(e) => handleRoleFilterChange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="mentor">Mentors</option>
            <option value="supervisor">Supervisors</option>
            <option value="admin">Admins</option>
          </select>
          <select
            value={filters.statusFilter}
            onChange={(e) => handleStatusFilterChange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
      </div>
    </div>
  );
}
