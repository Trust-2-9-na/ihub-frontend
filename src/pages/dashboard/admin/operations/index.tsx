import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../context/AuthContext';
import PrivilegeGuard from '../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../components/common/Toast';
import { Buttons } from '../../../../components/buttons/index';
import TrashDemo from '../../../../components/admin/TrashDemo';
import { 
  UserCog, 
  Users, 
  Calendar, 
  ClipboardList,
  RefreshCw,
  Activity,
  Eye,
  Settings,
  BarChart3,
  FileText,
  Trash2
} from 'lucide-react';

// Mock data for Operations Admin
const mockStats = {
  totalCohorts: 3,
  activeCohorts: 2,
  totalUsers: 45,
  activeUsers: 42,
  totalProposals: 28,
  pendingProposals: 5,
  totalWindows: 3,
  activeWindows: 2
};

const mockRecentActivity = [
  {
    id: '1',
    type: 'cohort',
    action: 'created',
    description: 'Spring 2025 Cohort was created',
    timestamp: '2024-10-10T10:30:00Z',
    user: 'Operations Admin'
  },
  {
    id: '2',
    type: 'proposal',
    action: 'submitted',
    description: 'AI-Powered Learning System proposal submitted',
    timestamp: '2024-10-10T09:15:00Z',
    user: 'John Doe'
  },
  {
    id: '3',
    type: 'window',
    action: 'activated',
    description: 'Fall 2024 Submission Window was activated',
    timestamp: '2024-10-09T14:20:00Z',
    user: 'Operations Admin'
  },
  {
    id: '4',
    type: 'user',
    action: 'assigned',
    description: 'Dr. Jane Smith assigned to Fall 2024 Cohort',
    timestamp: '2024-10-09T11:45:00Z',
    user: 'Operations Admin'
  }
];

export default function OperationsAdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'cohorts' | 'proposals' | 'users' | 'submission-windows' | 'trash'>('overview');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Debug logging (development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('OperationsAdminDashboard - User:', user);
    console.log('OperationsAdminDashboard - User adminType:', user?.adminType);
    console.log('OperationsAdminDashboard - User role:', user?.role);
  }

  const handleRefresh = () => {
    setToast({ message: 'Data refreshed successfully!', type: 'success' });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'cohort': return <Users size={16} className="text-blue-600" />;
      case 'proposal': return <ClipboardList size={16} className="text-green-600" />;
      case 'window': return <Calendar size={16} className="text-purple-600" />;
      case 'user': return <UserCog size={16} className="text-orange-600" />;
      default: return <Activity size={16} className="text-gray-600" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'cohort': return 'bg-blue-50 border-blue-200';
      case 'proposal': return 'bg-green-50 border-green-200';
      case 'window': return 'bg-purple-50 border-purple-200';
      case 'user': return 'bg-orange-50 border-orange-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard 
        privilegeId="ops_admin_access" 
        requireOpsAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <UserCog size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need Operations Admin privileges to access this page.
              </p>
              <p className="text-sm text-gray-500">
                Current user: {user?.username} | Role: {user?.role} | AdminType: {user?.adminType}
              </p>
            </div>
          </div>
        }
      >
        <DashboardLayout>
          <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center space-x-3">
                  <UserCog className="h-8 w-8 text-blue-600" />
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Operations Admin Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-500">
                      Manage cohorts, proposals, submission windows, and view user accounts
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 flex space-x-3">
                <Buttons
                  onClick={handleRefresh}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <RefreshCw size={16} className="mr-2" />
                  Refresh
                </Buttons>
              </div>
            </div>

           

            {/* Navigation Tabs */}
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {[
                  { id: 'overview', name: 'Overview', icon: <Activity size={16} /> },
                  { id: 'cohorts', name: 'Cohort Management', icon: <Users size={16} /> },
                  { id: 'proposals', name: 'Proposal Management', icon: <ClipboardList size={16} /> },
                  { id: 'users', name: 'User Management', icon: <Eye size={16} /> },
                  { id: 'submission-windows', name: 'Submission Windows', icon: <Calendar size={16} /> },
                  { id: 'trash', name: 'Trash', icon: <Trash2 size={16} /> },
                ].map((tab) => (
                  <Buttons key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="mr-2">{tab.icon}</span>
                    {tab.name}
                  </Buttons>
                ))}
              </nav>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                        <Users className="h-6 w-6 text-white" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Total Cohorts</p>
                        <p className="text-2xl font-semibold text-gray-900">{mockStats.totalCohorts}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                        <Activity className="h-6 w-6 text-white" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Active Cohorts</p>
                        <p className="text-2xl font-semibold text-gray-900">{mockStats.activeCohorts}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                        <ClipboardList className="h-6 w-6 text-white" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Total Proposals</p>
                        <p className="text-2xl font-semibold text-gray-900">{mockStats.totalProposals}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 bg-orange-500 rounded-md p-3">
                        <Calendar className="h-6 w-6 text-white" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Active Windows</p>
                        <p className="text-2xl font-semibold text-gray-900">{mockStats.activeWindows}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Operations Management</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                         onClick={() => setActiveTab('cohorts')}>
                      <Users size={24} className="text-green-600 mb-2" />
                      <h4 className="font-medium text-gray-900">Cohort Management</h4>
                      <p className="text-sm text-gray-600">Create, update, delete, enable/disable cohorts</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                         onClick={() => setActiveTab('proposals')}>
                      <ClipboardList size={24} className="text-purple-600 mb-2" />
                      <h4 className="font-medium text-gray-900">Proposal Management</h4>
                      <p className="text-sm text-gray-600">Read, update, disable, enable proposals</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                         onClick={() => setActiveTab('users')}>
                      <Users size={24} className="text-orange-600 mb-2" />
                      <h4 className="font-medium text-gray-900">User Management</h4>
                      <p className="text-sm text-gray-600">View student, mentor, supervisor accounts</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                         onClick={() => setActiveTab('submission-windows')}>
                      <Calendar size={24} className="text-blue-600 mb-2" />
                      <h4 className="font-medium text-gray-900">Submission Windows</h4>
                      <p className="text-sm text-gray-600">Manage submission windows and deadlines</p>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {mockRecentActivity.map((activity) => (
                      <div key={activity.id} className={`flex items-center p-3 rounded-lg border ${getActivityColor(activity.type)}`}>
                        <div className="flex-shrink-0 mr-3">
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(activity.timestamp).toLocaleString()} • {activity.user}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Cohorts Tab */}
            {activeTab === 'cohorts' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Cohort Management</h3>
                  <p className="text-gray-600 mb-4">Full CRUD access to cohort management</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <h4 className="font-medium text-green-900">Create Cohorts</h4>
                      <p className="text-sm text-green-700">Create new cohorts with full configuration</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <h4 className="font-medium text-blue-900">Manage Members</h4>
                      <p className="text-sm text-blue-700">Assign supervisors and students to cohorts</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                      <h4 className="font-medium text-purple-900">Enable/Disable</h4>
                      <p className="text-sm text-purple-700">Control cohort status and availability</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Proposals Tab */}
            {activeTab === 'proposals' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Proposal Management</h3>
                  <p className="text-gray-600 mb-4">Full management access to proposals</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <h4 className="font-medium text-green-900">Review Proposals</h4>
                      <p className="text-sm text-green-700">View and analyze submitted proposals</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <h4 className="font-medium text-blue-900">Approve/Reject</h4>
                      <p className="text-sm text-blue-700">Make decisions on proposal submissions</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                      <h4 className="font-medium text-purple-900">Enable/Disable</h4>
                      <p className="text-sm text-purple-700">Control proposal status and visibility</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">User Management (Read-Only)</h3>
                  <p className="text-gray-600 mb-4">View user accounts for students, mentors, and supervisors</p>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Eye size={20} className="text-orange-600" />
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-medium text-orange-800">Read-Only Access</h4>
                        <p className="text-sm text-orange-700 mt-1">
                          You can view user accounts but cannot create, edit, or delete users. 
                          For user management operations, contact a System Admin.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submission Windows Tab */}
            {activeTab === 'submission-windows' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Submission Windows Management</h3>
                  <p className="text-gray-600 mb-4">Full CRUD access to submission window management</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <h4 className="font-medium text-green-900">Create Windows</h4>
                      <p className="text-sm text-green-700">Create new submission windows with deadlines</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <h4 className="font-medium text-blue-900">Manage Deadlines</h4>
                      <p className="text-sm text-blue-700">Update timelines and requirements</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                      <h4 className="font-medium text-purple-900">Enable/Disable</h4>
                      <p className="text-sm text-purple-700">Control window status and availability</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Trash Tab */}
            {activeTab === 'trash' && (
              <div className="space-y-6">
                <TrashDemo onNavigateToTrash={() => window.location.href = '/dashboard/admin/operations/trash'} />
              </div>
            )}

            {/* Toast */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </DashboardLayout>
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}
