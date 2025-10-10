// System Admin Dashboard - Full system access
import React, { useState } from "react";
import DashboardLayout from "../../../../layouts/DashboardLayout";
import ProtectedRoute from "../../../../guards/ProtectedRoute";
import { useCohortManagement } from "../../../../hooks/useCohortManagement";
import { useAdminUsers } from "../../../../hooks/useAdminUsers";
import { useAuth } from "../../../../context/AuthContext";
import { UserFilters } from "../../../../types/user";
import Link from "next/link";
import CohortList from "../../../../components/cohort/CohortList";
import { UserGrid } from "../../../../components/user";
import { UserStats } from "../../../../sections/Stats/Users";
import { UserFilters as UserFiltersComponent } from "../../../../sections/Filter/Users";
import AdminCreationForm from "../../../../components/modals/admin/AdminCreationForm";
import PrivilegeManagementModal from "../../../../components/modals/admin/PrivilegeManagementModal";
import PrivilegeGuard from "../../../../components/guards/PrivilegeGuard";
import AdminActivityLogViewer from "../../../../components/admin/AdminActivityLogViewer";
import Toast from "../../../../components/common/Toast";
import { Buttons } from '../../../../components/buttons';
import { Shield, Users, UserCog, Calendar, Database, Activity, AlertTriangle } from "lucide-react";

export default function SystemAdminDashboard() {
    const { user } = useAuth();
    const { cohorts, loading, error } = useCohortManagement();
    const { 
        students, 
        supervisors, 
        mentors, 
        stats: userStats, 
        loading: usersLoading, 
        error: usersError,
        updateUserStatus,
        deleteUser,
        resetUserPassword,
        refreshUsers
    } = useAdminUsers();

    const [userFilters, setUserFilters] = useState<UserFilters>({
        searchTerm: '',
        roleFilter: 'all',
        statusFilter: 'all'
    });
    const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'supervisors' | 'mentors' | 'admins' | 'system'>('overview');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    
    // Admin management state
    const [showCreateAdmin, setShowCreateAdmin] = useState(false);
    const [showPrivilegeModal, setShowPrivilegeModal] = useState(false);
    const [selectedAdmin, setSelectedAdmin] = useState<unknown>(null);

    const handleViewCohortDetails = (cohort: unknown) => {
        console.log('Viewing cohort details:', cohort);
    };

    const handleUserFiltersChange = (filters: UserFilters) => {
        setUserFilters(filters);
    };

    const handleClearUserFilters = () => {
        setUserFilters({
            searchTerm: '',
            roleFilter: 'all',
            statusFilter: 'all'
        });
    };

    const handleUpdateUserStatus = async (userId: string, status: 'active' | 'disabled' | 'pending') => {
        const result = await updateUserStatus(userId, status);
        setToast({
            message: result.message || (result.success ? 'User status updated successfully' : 'Failed to update user status'),
            type: result.success ? 'success' : 'error'
        });
    };

    const handleDeleteUser = async (userId: string) => {
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            const result = await deleteUser(userId);
            setToast({
                message: result.message || (result.success ? 'User deleted successfully' : 'Failed to delete user'),
                type: result.success ? 'success' : 'error'
            });
        }
    };

    const handleResetPassword = async (userId: string) => {
        const result = await resetUserPassword(userId);
        setToast({
            message: result.message || (result.success ? 'Password reset email sent' : 'Failed to send password reset email'),
            type: result.success ? 'success' : 'error'
        });
    };

    const handleViewUserDetails = (user: unknown) => {
        console.log('Viewing user details:', user);
    };

    // Admin management handlers
    const handleCreateAdmin = () => {
        setShowCreateAdmin(true);
    };

    const handleManagePrivileges = (admin: unknown) => {
        setSelectedAdmin(admin);
        setShowPrivilegeModal(true);
    };

    const handleAdminCreated = (admin: unknown) => {
        console.log('Admin created:', admin);
        refreshUsers();
    };

    const handlePrivilegesUpdated = (adminId: string, privileges: unknown[]) => {
        console.log('Privileges updated for admin:', adminId, privileges);
        refreshUsers();
    };

    return (
        <ProtectedRoute allowedRoles={["admin"]}>
            <PrivilegeGuard privilegeId="system_admin_access" requireSystemAdmin={true}>
                <DashboardLayout>
                    <div className="space-y-6">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center space-x-3">
                                    <Shield className="h-8 w-8 text-purple-600" />
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900">System Admin Dashboard</h1>
                                        <p className="mt-1 text-sm text-gray-500">
                                            Welcome back, {user?.username || 'System Admin'}! Full system access and control.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-4 sm:mt-0 flex space-x-3">
                                <Buttons onClick={refreshUsers}
                                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    <Activity size={16} className="mr-2" />
                                    Refresh
                                </Buttons>
                                <Link
                                    href="/dashboard/admin/cohorts"
                                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    <Users size={16} className="mr-2" />
                                    Manage Cohorts
                                </Link>
                                <Link
                                    href="/dashboard/admin/submission-windows"
                                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                    <Calendar size={16} className="mr-2" />
                                    Submission Windows
                                </Link>
                            </div>
                        </div>

                        {/* System Admin Quick Actions */}
                        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6 border border-purple-200">
                            <h3 className="text-lg font-semibold text-purple-900 mb-4 flex items-center">
                                <Shield size={20} className="mr-2" />
                                System Administration
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                     onClick={() => setActiveTab('admins')}>
                                    <UserCog size={24} className="text-purple-600 mb-2" />
                                    <h4 className="font-medium text-gray-900">Admin Management</h4>
                                    <p className="text-sm text-gray-600">Create & manage Operations Admins</p>
                                </div>
                                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                     onClick={() => setActiveTab('students')}>
                                    <Users size={24} className="text-blue-600 mb-2" />
                                    <h4 className="font-medium text-gray-900">Student Management</h4>
                                    <p className="text-sm text-gray-600">Create, update, disable students</p>
                                </div>
                                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                     onClick={() => setActiveTab('supervisors')}>
                                    <Users size={24} className="text-green-600 mb-2" />
                                    <h4 className="font-medium text-gray-900">Supervisor Management</h4>
                                    <p className="text-sm text-gray-600">Create, update, disable supervisors</p>
                                </div>
                                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                     onClick={() => setActiveTab('mentors')}>
                                    <Users size={24} className="text-orange-600 mb-2" />
                                    <h4 className="font-medium text-gray-900">Mentor Management</h4>
                                    <p className="text-sm text-gray-600">Create, update, disable mentors</p>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Tabs */}
                        <div className="border-b border-gray-200">
                            <nav className="-mb-px flex space-x-8">
                                {[
                                    { id: 'overview', name: 'Overview', count: null },
                                    { id: 'students', name: 'Students', count: students.length },
                                    { id: 'supervisors', name: 'Supervisors', count: supervisors.length },
                                    { id: 'mentors', name: 'Mentors', count: mentors.length },
                                    { id: 'admins', name: 'Admins', count: null },
                                    { id: 'system', name: 'System', count: null }
                                ].map((tab) => (
                                    <Buttons key={tab.id}
                                        onClick={() => setActiveTab(tab.id as any)}
                                        className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                            activeTab === tab.id
                                                ? 'border-purple-500 text-purple-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        {tab.name}
                                        {tab.count !== null && (
                                            <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                                                activeTab === tab.id
                                                    ? 'bg-purple-100 text-purple-600'
                                                    : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {tab.count}
                                            </span>
                                        )}
                                    </Buttons>
                                ))}
                            </nav>
                        </div>

                        {/* Error Display */}
                        {(error || usersError) && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex">
                                    <div className="flex-shrink-0">
                                        <AlertTriangle className="h-5 w-5 text-red-400" />
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-sm font-medium text-red-800">Error</h3>
                                        <div className="mt-2 text-sm text-red-700">
                                            <p>{error || usersError}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab Content */}
                        {activeTab === 'overview' && (
                            <>
                                {/* User Statistics */}
                                {userStats && <UserStats stats={userStats} loading={usersLoading} />}

                                {/* Cohort Overview */}
                                <div className="bg-white shadow rounded-lg">
                                    <div className="px-4 py-5 sm:p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                                Recent Cohorts
                                            </h3>
                                            <Link
                                                href="/dashboard/admin/cohorts"
                                                className="text-sm font-medium text-blue-600 hover:text-blue-500"
                                            >
                                                View all cohorts →
                                            </Link>
                                        </div>

                                        <CohortList 
                                            cohorts={cohorts} 
                                            loading={loading} 
                                            onViewDetails={handleViewCohortDetails}
                                        />
                                    </div>
                                </div>

                                {/* Admin Activity Log */}
                                <PrivilegeGuard privilegeId="analytics_view">
                                    <AdminActivityLogViewer limit={20} />
                                </PrivilegeGuard>
                            </>
                        )}

                        {activeTab === 'students' && (
                            <>
                                <UserFiltersComponent
                                    filters={userFilters}
                                    onFiltersChange={handleUserFiltersChange}
                                    onClearFilters={handleClearUserFilters}
                                />
                                <UserGrid
                                    users={students}
                                    loading={usersLoading}
                                    onUpdateStatus={handleUpdateUserStatus}
                                    onDelete={handleDeleteUser}
                                    onResetPassword={handleResetPassword}
                                    onViewDetails={handleViewUserDetails}
                                    emptyMessage="No students found"
                                />
                            </>
                        )}

                        {activeTab === 'supervisors' && (
                            <>
                                <UserFiltersComponent
                                    filters={userFilters}
                                    onFiltersChange={handleUserFiltersChange}
                                    onClearFilters={handleClearUserFilters}
                                />
                                <UserGrid
                                    users={supervisors}
                                    loading={usersLoading}
                                    onUpdateStatus={handleUpdateUserStatus}
                                    onDelete={handleDeleteUser}
                                    onResetPassword={handleResetPassword}
                                    onViewDetails={handleViewUserDetails}
                                    emptyMessage="No supervisors found"
                                />
                            </>
                        )}

                        {activeTab === 'mentors' && (
                            <>
                                <UserFiltersComponent
                                    filters={userFilters}
                                    onFiltersChange={handleUserFiltersChange}
                                    onClearFilters={handleClearUserFilters}
                                />
                                <UserGrid
                                    users={mentors}
                                    loading={usersLoading}
                                    onUpdateStatus={handleUpdateUserStatus}
                                    onDelete={handleDeleteUser}
                                    onResetPassword={handleResetPassword}
                                    onViewDetails={handleViewUserDetails}
                                    emptyMessage="No mentors found"
                                />
                            </>
                        )}

                        {activeTab === 'admins' && (
                            <>
                                <div className="bg-white shadow rounded-lg">
                                    <div className="px-4 py-5 sm:p-6">
                                        <div className="flex items-center justify-between mb-6">
                                            <div>
                                                <h3 className="text-lg leading-6 font-medium text-gray-900">
                                                    Operations Admin Management
                                                </h3>
                                                <p className="mt-1 text-sm text-gray-500">
                                                    Create and manage Operations Admin accounts with specific privileges
                                                </p>
                                            </div>
                                            <PrivilegeGuard privilegeId="admin_create">
                                                <Buttons
                                                    onClick={handleCreateAdmin}
                                                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                                                >
                                                    <UserCog size={16} className="mr-2" />
                                                    Create Operations Admin
                                                </Buttons>
                                            </PrivilegeGuard>
                                        </div>

                                        {/* Operations Admin Users Table */}
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Operations Admin
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Privileges
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Status
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Created
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Last Login
                                                        </th>
                                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Actions
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {students.filter(u => u.role === 'admin' && u.adminType === 'OpsAdmin').map((admin) => (
                                                        <tr key={admin.id}>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="flex items-center">
                                                                    <div className="flex-shrink-0 h-10 w-10">
                                                                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                                            <span className="text-sm font-medium text-blue-600">
                                                                                {admin.firstName?.charAt(0)}{admin.lastName?.charAt(0)}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="ml-4">
                                                                        <div className="text-sm font-medium text-gray-900">
                                                                            {admin.firstName} {admin.lastName}
                                                                        </div>
                                                                        <div className="text-sm text-gray-500">
                                                                            {admin.email}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm text-gray-900">
                                                                    {admin.privileges ? admin.privileges.length : 0} privileges
                                                                </div>
                                                                <div className="text-xs text-gray-500">
                                                                    {admin.privileges?.slice(0, 2).map(p => p.name).join(', ')}
                                                                    {admin.privileges && admin.privileges.length > 2 && '...'}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                                    admin.status === 'active' 
                                                                        ? 'bg-green-100 text-green-800' 
                                                                        : admin.status === 'disabled'
                                                                        ? 'bg-red-100 text-red-800'
                                                                        : 'bg-yellow-100 text-yellow-800'
                                                                }`}>
                                                                    {admin.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {new Date(admin.createdAt).toLocaleDateString()}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {admin.lastLogin ? new Date(admin.lastLogin).toLocaleDateString() : 'Never'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                                <div className="flex justify-end space-x-2">
                                                                    <PrivilegeGuard privilegeId="admin_privileges">
                                                                        <Buttons
                                                                            onClick={() => handleManagePrivileges(admin)}
                                                                            className="text-blue-600 hover:text-blue-900"
                                                                        >
                                                                            Manage Privileges
                                                                        </Buttons>
                                                                    </PrivilegeGuard>
                                                                    <PrivilegeGuard privilegeId="user_update">
                                                                        <Buttons
                                                                            onClick={() => handleUpdateUserStatus(admin.id, admin.status === 'active' ? 'disabled' : 'active')}
                                                                            className={admin.status === 'active' ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}
                                                                        >
                                                                            {admin.status === 'active' ? 'Disable' : 'Enable'}
                                                                        </Buttons>
                                                                    </PrivilegeGuard>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'system' && (
                            <div className="bg-white shadow rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                                        System Administration
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="border border-gray-200 rounded-lg p-4">
                                            <h4 className="font-medium text-gray-900 mb-2">Database Management</h4>
                                            <p className="text-sm text-gray-600 mb-4">Manage database operations and maintenance</p>
                                            <Buttons className="text-sm text-blue-600 hover:text-blue-800">
                                                Database Tools →
                                            </Buttons>
                                        </div>
                                        <div className="border border-gray-200 rounded-lg p-4">
                                            <h4 className="font-medium text-gray-900 mb-2">System Logs</h4>
                                            <p className="text-sm text-gray-600 mb-4">View and analyze system logs</p>
                                            <Buttons className="text-sm text-blue-600 hover:text-blue-800">
                                                View Logs →
                                            </Buttons>
                                        </div>
                                        <div className="border border-gray-200 rounded-lg p-4">
                                            <h4 className="font-medium text-gray-900 mb-2">Backup & Recovery</h4>
                                            <p className="text-sm text-gray-600 mb-4">Manage system backups and recovery</p>
                                            <Buttons className="text-sm text-blue-600 hover:text-blue-800">
                                                Backup Tools →
                                            </Buttons>
                                        </div>
                                        <div className="border border-gray-200 rounded-lg p-4">
                                            <h4 className="font-medium text-gray-900 mb-2">System Configuration</h4>
                                            <p className="text-sm text-gray-600 mb-4">Configure system-wide settings</p>
                                            <Buttons className="text-sm text-blue-600 hover:text-blue-800">
                                                Configuration →
                                            </Buttons>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Toast Notifications */}
                        {toast && (
                            <Toast
                                message={toast.message}
                                type={toast.type}
                                onClose={() => setToast(null)}
                            />
                        )}

                        {/* Admin Management Modals */}
                        <AdminCreationForm
                            isOpen={showCreateAdmin}
                            onClose={() => setShowCreateAdmin(false)}
                            onAdminCreated={handleAdminCreated}
                        />

                        <PrivilegeManagementModal
                            isOpen={showPrivilegeModal}
                            onClose={() => setShowPrivilegeModal(false)}
                            admin={selectedAdmin}
                            onPrivilegesUpdated={handlePrivilegesUpdated}
                        />
                    </div>
                </DashboardLayout>
            </PrivilegeGuard>
        </ProtectedRoute>
    );
}
