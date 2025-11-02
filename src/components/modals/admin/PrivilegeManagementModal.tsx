import React, { useState, useEffect } from 'react';
import { User, PrivilegeCategory } from '../../types/user';
import { ADMIN_PRIVILEGES, getPrivilegesByCategory } from '../../../lib/admin/privileges';
import { systemAdminUserApi } from '../../../lib/api/users';
import { Buttons } from '../../buttons/index';
import Toast from '../../common/Toast';

interface PrivilegeManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  admin: User | null;
  onPrivilegesUpdated: (adminId: string, privileges: any[]) => void;
}

export default function PrivilegeManagementModal({
  isOpen,
  onClose,
  admin,
  onPrivilegesUpdated,
}: PrivilegeManagementModalProps) {
  const [selectedPrivileges, setSelectedPrivileges] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (admin && admin.privileges) {
      setSelectedPrivileges(admin.privileges.map(p => p.id));
    } else {
      setSelectedPrivileges([]);
    }
  }, [admin]);

  const handlePrivilegeToggle = (privilegeId: string) => {
    setSelectedPrivileges(prev => 
      prev.includes(privilegeId)
        ? prev.filter(id => id !== privilegeId)
        : [...prev, privilegeId]
    );
  };

  const handleCategoryToggle = (category: PrivilegeCategory) => {
    const categoryPrivileges = getPrivilegesByCategory(category).map(p => p.id);
    const allSelected = categoryPrivileges.every(id => selectedPrivileges.includes(id));
    
    if (allSelected) {
      // Deselect all privileges in this category
      setSelectedPrivileges(prev => prev.filter(id => !categoryPrivileges.includes(id)));
    } else {
      // Select all privileges in this category
      setSelectedPrivileges(prev => [...new Set([...prev, ...categoryPrivileges])]);
    }
  };

  const handleSubmit = async () => {
    if (!admin) return;

    setError(null);
    setSuccess(null);

    try {
      setLoading(true);
      
      const privileges = ADMIN_PRIVILEGES.filter(p => selectedPrivileges.includes(p.id));
      
      const response = await adminUserApi.updateAdminPrivileges(admin.id, privileges);
      
      if (response.success) {
        setSuccess('Privileges updated successfully');
        onPrivilegesUpdated(admin.id, privileges);
        setTimeout(() => {
          onClose();
          setSuccess(null);
        }, 1500);
      } else {
        setError(response.message || 'Failed to update privileges');
      }
    } catch (err) {
      setError('An error occurred while updating privileges');
      console.error('Privilege update error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !admin) return null;

  const categories: PrivilegeCategory[] = [
    'user_management',
    'cohort_management',
    'proposal_management',
    'system_settings',
    'admin_management',
    'analytics',
    'notifications'
  ];

  const getCategoryDisplayName = (category: PrivilegeCategory): string => {
    const names = {
      user_management: 'User Management',
      cohort_management: 'Cohort Management',
      proposal_management: 'Proposal Management',
      system_settings: 'System Settings',
      admin_management: 'Admin Management',
      analytics: 'Analytics',
      notifications: 'Notifications'
    };
    return names[category];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            Manage Privileges - {admin.firstName} {admin.lastName}
          </h2>
          <Buttons variant="outlined" color="default" onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            ✕
          </Buttons>
        </div>

        {error && <Toast message={error} type="error" />}
        {success && <Toast message={success} type="success" />}

        <div className="space-y-6">
          {categories.map(category => {
            const categoryPrivileges = getPrivilegesByCategory(category);
            const selectedCount = categoryPrivileges.filter(p => selectedPrivileges.includes(p.id)).length;
            const allSelected = selectedCount === categoryPrivileges.length;
            const someSelected = selectedCount > 0;

            return (
              <div key={category} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-medium text-gray-900">
                    {getCategoryDisplayName(category)}
                  </h3>
                  <Buttons variant="outlined" color="default" type="button"
                    onClick={() => handleCategoryToggle(category)}
                    className={`px-3 py-1 rounded text-sm font-medium ${
                      allSelected
                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                        : someSelected
                        ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                    disabled={loading}
                  >
                    {allSelected ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {categoryPrivileges.map(privilege => (
                    <label
                      key={privilege.id}
                      className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPrivileges.includes(privilege.id)}
                        onChange={() => handlePrivilegeToggle(privilege.id)}
                        className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        disabled={loading}
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {privilege.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {privilege.description}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          Actions: {privilege.actions.join(', ')}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <Buttons
            variant="outlined"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Buttons>
          <Buttons
            variant="contained"
            color="add"
            onClick={handleSubmit}
            loading={loading}
          >
            Update Privileges
          </Buttons>
        </div>
      </div>
    </div>
  );
}
