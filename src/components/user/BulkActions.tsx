import React from "react";
import { User } from "../../../types/user";

import { Buttons } from '../buttons/index';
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
            <Buttons variant="contained" color="success"
              onClick={onEnableAll}
            >
              Enable All
            </Buttons>
            <Buttons variant="contained" color="error"
              onClick={onDisableAll}
            >
              Disable All
            </Buttons>
          </div>
        </div>
        <div className="text-sm text-gray-500">
          Bulk actions help manage multiple users efficiently
        </div>
      </div>
    </div>
  );
}
