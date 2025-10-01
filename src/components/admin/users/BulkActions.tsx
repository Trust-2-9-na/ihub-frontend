import React from "react";
import { User } from "../../../types/user";

interface BulkActionsProps {
  filteredUsers: User[];
  onEnableAll: () => void;
  onDisableAll: () => void;
}

export default function BulkActions({ filteredUsers, onEnableAll, onDisableAll }: BulkActionsProps) {
  if (filteredUsers.length === 0) return null;

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} selected
          </span>
          <div className="flex gap-2">
            <button 
              className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded-md hover:bg-green-200 transition-colors"
              onClick={onEnableAll}
            >
              Enable All
            </button>
            <button 
              className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors"
              onClick={onDisableAll}
            >
              Disable All
            </button>
          </div>
        </div>
        <div className="text-sm text-gray-500">
          Bulk actions help manage multiple users efficiently
        </div>
      </div>
    </div>
  );
}
