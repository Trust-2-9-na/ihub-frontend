import React from "react";
import { UserPlus, Download } from "lucide-react";

import { Buttons } from '../../../components/buttons/index';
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
        <Buttons variant="contained" color="success" onClick={onAddUser}
          
        >
          <UserPlus size={16} className="mr-2" />
          Add User
        </Buttons>
        <Buttons variant="contained" color="add" onClick={onExportData}
          
        >
          <Download size={16} className="mr-2" />
          Export Data
        </Buttons>
      </div>

    </div>
  );
}
