import React, { useEffect, useMemo, useState } from 'react';
import Modal from '../common/Modal';
import { TextInput, EmailInput } from '../../inputs';
import { Buttons } from '../../buttons';
import Spinner from '../../spinners/Spinners';
import { User } from '../../../types/user';
import { updateUserByAdmin } from '../../../lib/api/users';
import { 
  Shield, 
  UserCheck, 
  UserX, 
  Settings, 
  Key,
  Eye,
  Edit,
  Trash2,
  Calendar,
  Users,
  FileText,
  ClipboardList
} from 'lucide-react';

type RoleOption = 'student' | 'mentor' | 'supervisor' | 'admin' | 'systemadmin' | 'opsadmin';

interface AdminEditUserPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSaved?: (updated?: User) => void;
}

// Mock permissions data - in real app this would come from API
const mockPermissions = [
  { id: 'user_read', name: 'View Users', description: 'Can view user information', category: 'User Management' },
  { id: 'user_write', name: 'Edit Users', description: 'Can edit user profiles', category: 'User Management' },
  { id: 'user_delete', name: 'Delete Users', description: 'Can delete user accounts', category: 'User Management' },
  { id: 'cohort_read', name: 'View Cohorts', description: 'Can view cohort information', category: 'Cohort Management' },
  { id: 'cohort_write', name: 'Edit Cohorts', description: 'Can create and edit cohorts', category: 'Cohort Management' },
  { id: 'cohort_delete', name: 'Delete Cohorts', description: 'Can delete cohorts', category: 'Cohort Management' },
  { id: 'proposal_read', name: 'View Proposals', description: 'Can view proposal submissions', category: 'Proposal Management' },
  { id: 'proposal_write', name: 'Edit Proposals', description: 'Can edit and review proposals', category: 'Proposal Management' },
  { id: 'proposal_delete', name: 'Delete Proposals', description: 'Can delete proposals', category: 'Proposal Management' },
  { id: 'submission_windows', name: 'Manage Submission Windows', description: 'Can manage submission periods', category: 'Submission Management' },
  { id: 'system_admin_access', name: 'System Admin Access', description: 'Full system administration access', category: 'System Administration' },
  { id: 'reports_read', name: 'View Reports', description: 'Can view system reports', category: 'Reporting' },
  { id: 'reports_write', name: 'Generate Reports', description: 'Can generate custom reports', category: 'Reporting' },
];

const getPermissionIcon = (permissionId: string) => {
  if (permissionId.includes('user')) return <Users size={16} className="text-blue-600" />;
  if (permissionId.includes('cohort')) return <Users size={16} className="text-green-600" />;
  if (permissionId.includes('proposal')) return <FileText size={16} className="text-purple-600" />;
  if (permissionId.includes('submission')) return <Calendar size={16} className="text-orange-600" />;
  if (permissionId.includes('system')) return <Shield size={16} className="text-red-600" />;
  if (permissionId.includes('report')) return <ClipboardList size={16} className="text-indigo-600" />;
  return <Settings size={16} className="text-gray-600" />;
};

export default function AdminEditUserPermissionsModal({ isOpen, onClose, user, onSaved }: AdminEditUserPermissionsModalProps) {
  const roleLower: RoleOption = (user.role || '').toString().toLowerCase() as RoleOption;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [userRole, setUserRole] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFirstName(user.profile?.first_name || user.firstName || '');
    setLastName(user.profile?.last_name || user.lastName || '');
    setEmail(user.email || '');
    setUserRole(user.role || '');
    setIsActive(user.is_active ?? true);
    
    // Mock user permissions - in real app this would come from API
    setUserPermissions(user.privileges?.map(p => p.id) || []);
    
    setError(null);
    setSuccess(null);
  }, [isOpen, user]);

  const canSave = useMemo(() => {
    return firstName && lastName && email && email.includes('@');
  }, [firstName, lastName, email]);

  const handlePermissionToggle = (permissionId: string) => {
    setUserPermissions(prev => 
      prev.includes(permissionId) 
        ? prev.filter(p => p !== permissionId)
        : [...prev, permissionId]
    );
  };

  const handleRoleChange = (newRole: string) => {
    setUserRole(newRole);
    
    // Auto-assign permissions based on role
    let defaultPermissions: string[] = [];
    switch (newRole.toLowerCase()) {
      case 'student':
        defaultPermissions = [];
        break;
      case 'mentor':
        defaultPermissions = ['proposal_read', 'cohort_read'];
        break;
      case 'supervisor':
        defaultPermissions = ['proposal_read', 'proposal_write', 'cohort_read', 'cohort_write', 'reports_read'];
        break;
      case 'admin':
        if (user.adminType === 'OpsAdmin') {
          defaultPermissions = ['user_read', 'cohort_read', 'cohort_write', 'cohort_delete', 'proposal_read', 'proposal_write', 'proposal_delete', 'submission_windows', 'reports_read', 'reports_write'];
        } else if (user.adminType === 'SystemAdmin') {
          defaultPermissions = ['user_read', 'user_write', 'user_delete', 'cohort_read', 'cohort_write', 'cohort_delete', 'proposal_read', 'proposal_write', 'proposal_delete', 'submission_windows', 'system_admin_access', 'reports_read', 'reports_write'];
        }
        break;
    }
    setUserPermissions(defaultPermissions);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const payload: any = {
        email,
        role: userRole,
        is_active: isActive,
        permissions: userPermissions,
        profile: {
          first_name: firstName,
          last_name: lastName,
        },
      };

      const res = await updateUserByAdmin(user.user_id, payload);
      if (!res.success) throw new Error(res.message || 'Failed to update user permissions');
      
      setSuccess('User permissions updated successfully');
      onSaved && onSaved(res.data as unknown as User);
      setTimeout(onClose, 600);
    } catch (err: any) {
      setError(err?.message || 'Failed to update user permissions');
    } finally {
      setLoading(false);
    }
  };

  const groupedPermissions = mockPermissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = [];
    }
    acc[permission.category].push(permission);
    return acc;
  }, {} as Record<string, typeof mockPermissions>);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit User Permissions" size="large">
      <form onSubmit={handleSave} className="space-y-6">
        {/* User Basic Info (Read-only) */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <UserCheck size={20} className="mr-2 text-blue-600" />
            User Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <div className="px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-900">
                {firstName}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <div className="px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-900">
                {lastName}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-900">
                {email}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Role</label>
              <div className="px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-900">
                {userRole}
              </div>
            </div>
          </div>
        </div>

        {/* Role and Status Management */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Settings size={20} className="mr-2 text-blue-600" />
            Role & Status Management
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">User Role</label>
              <select
                value={userRole}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="student">Student</option>
                <option value="mentor">Mentor</option>
                <option value="supervisor">Supervisor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Account Status</label>
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="status"
                    checked={isActive}
                    onChange={() => setIsActive(true)}
                    className="mr-2"
                  />
                  <span className="text-green-700">Active</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="status"
                    checked={!isActive}
                    onChange={() => setIsActive(false)}
                    className="mr-2"
                  />
                  <span className="text-red-700">Disabled</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Permissions Management */}
        <div className="bg-purple-50 rounded-lg p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Key size={20} className="mr-2 text-purple-600" />
            Permissions Management
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Select the permissions this user should have. Changes will take effect immediately.
          </p>
          
          <div className="space-y-6">
            {Object.entries(groupedPermissions).map(([category, permissions]) => (
              <div key={category} className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="text-md font-medium text-gray-900 mb-3">{category}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {permissions.map((permission) => (
                    <label key={permission.id} className="flex items-start space-x-3 p-3 rounded-md hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={userPermissions.includes(permission.id)}
                        onChange={() => handlePermissionToggle(permission.id)}
                        className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          {getPermissionIcon(permission.id)}
                          <span className="text-sm font-medium text-gray-900">{permission.name}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{permission.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-green-50 rounded-lg p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-2 flex items-center">
            <Eye size={20} className="mr-2 text-green-600" />
            Permission Summary
          </h3>
          <div className="text-sm text-gray-600">
            <p><strong>Total Permissions:</strong> {userPermissions.length}</p>
            <p><strong>Categories:</strong> {Object.keys(groupedPermissions).filter(category => 
              groupedPermissions[category].some(p => userPermissions.includes(p.id))
            ).length}</p>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md p-3">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-md p-3">{success}</div>}

        <div className="flex justify-end gap-3">
          <Buttons type="button" onClick={onClose} variant="outlined" color="default" size="medium">
            Cancel
          </Buttons>
          <Buttons type="submit" disabled={loading || !canSave} variant="contained" color="primary" size="medium">
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <Spinner size={18} color="white" />
                <span>Saving Permissions...</span>
              </span>
            ) : (
              'Save Permissions'
            )}
          </Buttons>
        </div>
      </form>
    </Modal>
  );
}
