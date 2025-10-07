import React from "react";
import { UserPlus, Download } from "lucide-react";

interface UserManagementHeaderProps {
  onAddUser: () => void;
  onExportData: () => void;
}

export default function UserManagementHeader({ onAddUser, onExportData }: UserManagementHeaderProps) {
  return (
    <div className="flex justify-between items-center">
      
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="text-gray-600">Manage all users, roles, and permissions</p>
      </div>


      <div className="flex gap-3">
        <button 
          onClick={onAddUser}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
        >
          <UserPlus size={16} className="mr-2" />
          Add User
        </button>
        <button 
          onClick={onExportData}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          <Download size={16} className="mr-2" />
          Export Data
        </button>
      </div>

    </div>
  );
}
