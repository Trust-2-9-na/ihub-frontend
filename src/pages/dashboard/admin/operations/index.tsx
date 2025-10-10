// Operations Admin Dashboard - Limited system access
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
import Toast from "../../../../components/common/Toast";
import { Buttons } from '../../../../components/buttons';
import { Users, UserCog, Calendar, Activity, AlertTriangle, ClipboardList, BarChart3 } from "lucide-react";

export default function OperationsAdminDashboard() {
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
    const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'supervisors' | 'mentors' | 'operations'>('overview');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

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

    return (
        <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center space-x-3">
                                <UserCog className="h-8 w-8 text-blue-600" />
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">Operations Admin Dashboard</h1>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Welcome back, {user?.username || 'Operations Admin'}! Manage daily operations and user activities.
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

                    {/* Operations Admin Quick Actions */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                        <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                            <UserCog size={20} className="mr-2" />
                            Operations Management
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                 onClick={() => setActiveTab('operations')}>
                                <Users size={24} className="text-green-600 mb-2" />
                                <h4 className="font-medium text-gray-900">Cohort Management</h4>
                                <p className="text-sm text-gray-600">CRUD operations & supervisor assignment</p>
                            </div>
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                 onClick={() => setActiveTab('students')}>
                                <ClipboardList size={24} className="text-purple-600 mb-2" />
                                <h4 className="font-medium text-gray-900">Proposal Review</h4>
                                <p className="text-sm text-gray-600">Review & approve proposals</p>
                            </div>
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                 onClick={() => setActiveTab('mentors')}>
                                <Users size={24} className="text-orange-600 mb-2" />
                                <h4 className="font-medium text-gray-900">Mentor Assignment</h4>
                                <p className="text-sm text-gray-600">Assign mentors to student groups</p>
                            </div>
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                 onClick={() => setActiveTab('supervisors')}>
                                <Calendar size={24} className="text-blue-600 mb-2" />
                                <h4 className="font-medium text-gray-900">Student Assignment</h4>
                                <p className="text-sm text-gray-600">Assign students to cohorts</p>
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
                                { id: 'operations', name: 'Operations', count: null }
                            ].map((tab) => (
                                <Buttons key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                        activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    {tab.name}
                                    {tab.count !== null && (
                                        <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                                            activeTab === tab.id
                                                ? 'bg-blue-100 text-blue-600'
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

                            {/* Recent Activity */}
                            <div className="bg-white shadow rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                                        Recent Activity
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-shrink-0">
                                                <Users className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-gray-900">New student registered</p>
                                                <p className="text-sm text-gray-500">2 hours ago</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-shrink-0">
                                                <ClipboardList className="h-5 w-5 text-green-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-gray-900">Proposal submitted for review</p>
                                                <p className="text-sm text-gray-500">4 hours ago</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-shrink-0">
                                                <Calendar className="h-5 w-5 text-purple-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-gray-900">Submission window opened</p>
                                                <p className="text-sm text-gray-500">1 day ago</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'students' && (
                        <>
                            <div className="bg-white shadow rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                                Proposal Review & Approval
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Review submitted proposals and approve them for cohort assignment
                                            </p>
                                        </div>
                                        <div className="flex space-x-3">
                                            <Buttons
                                                onClick={() => {/* TODO: Implement refresh proposals */}}
                                                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                            >
                                                <Activity size={16} className="mr-2" />
                                                Refresh Proposals
                                            </Buttons>
                                        </div>
                                    </div>

                                    {/* Proposal Review Table */}
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Student
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Proposal Title
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Submission Window
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Submitted
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {/* TODO: Replace with actual proposal data */}
                                                <tr>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="flex-shrink-0 h-10 w-10">
                                                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                                    <span className="text-sm font-medium text-blue-600">JD</span>
                                                                </div>
                                                            </div>
                                                            <div className="ml-4">
                                                                <div className="text-sm font-medium text-gray-900">John Doe</div>
                                                                <div className="text-sm text-gray-500">john.doe@university.edu</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm text-gray-900 max-w-xs truncate">
                                                            AI-Powered Learning Management System
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">Fall 2024</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                            Pending Review
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        2 days ago
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <div className="flex justify-end space-x-2">
                                                            <Buttons
                                                                onClick={() => {/* TODO: Implement view proposal */}}
                                                                className="text-blue-600 hover:text-blue-900"
                                                            >
                                                                View Proposal
                                                            </Buttons>
                                                            <Buttons
                                                                onClick={() => {/* TODO: Implement approve proposal */}}
                                                                className="text-green-600 hover:text-green-900"
                                                            >
                                                                Approve
                                                            </Buttons>
                                                            <Buttons
                                                                onClick={() => {/* TODO: Implement reject proposal */}}
                                                                className="text-red-600 hover:text-red-900"
                                                            >
                                                                Reject
                                                            </Buttons>
                                                        </div>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'supervisors' && (
                        <>
                            <div className="bg-white shadow rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                                Student-Cohort Assignment
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Assign approved students to cohorts during proposal approval process
                                            </p>
                                        </div>
                                        <div className="flex space-x-3">
                                            <Buttons
                                                onClick={() => {/* TODO: Implement assign students */}}
                                                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                            >
                                                <Calendar size={16} className="mr-2" />
                                                Assign Students
                                            </Buttons>
                                            <Buttons
                                                onClick={() => {/* TODO: Implement bulk assignment */}}
                                                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                            >
                                                <Activity size={16} className="mr-2" />
                                                Bulk Assignment
                                            </Buttons>
                                        </div>
                                    </div>

                                    {/* Student Assignment Table */}
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Student
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Proposal Status
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Assigned Cohort
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Assignment Status
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Assigned Date
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {students.map((student) => (
                                                    <tr key={student.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                <div className="flex-shrink-0 h-10 w-10">
                                                                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                                        <span className="text-sm font-medium text-blue-600">
                                                                            {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <div className="ml-4">
                                                                    <div className="text-sm font-medium text-gray-900">
                                                                        {student.firstName} {student.lastName}
                                                                    </div>
                                                                    <div className="text-sm text-gray-500">
                                                                        {student.email}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                                                Approved
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {/* TODO: Get actual assigned cohort */}
                                                                Fall 2024 Cohort
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                                student.status === 'active' 
                                                                    ? 'bg-green-100 text-green-800' 
                                                                    : student.status === 'disabled'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                                {student.status === 'active' ? 'Assigned' : 'Pending'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {/* TODO: Get actual assignment date */}
                                                            3 days ago
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                            <div className="flex justify-end space-x-2">
                                                                <Buttons
                                                                    onClick={() => handleViewUserDetails(student)}
                                                                    className="text-blue-600 hover:text-blue-900"
                                                                >
                                                                    View Details
                                                                </Buttons>
                                                                <Buttons
                                                                    onClick={() => {/* TODO: Implement reassign student */}}
                                                                    className="text-blue-600 hover:text-blue-900"
                                                                >
                                                                    Reassign
                                                                </Buttons>
                                                                <Buttons
                                                                    onClick={() => {/* TODO: Implement view cohort */}}
                                                                    className="text-purple-600 hover:text-purple-900"
                                                                >
                                                                    View Cohort
                                                                </Buttons>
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

                    {activeTab === 'mentors' && (
                        <>
                            <div className="bg-white shadow rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                                Mentor-Student Assignment
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Assign mentors to groups of students for project guidance
                                            </p>
                                        </div>
                                        <div className="flex space-x-3">
                                            <Buttons
                                                onClick={() => {/* TODO: Implement assign mentors */}}
                                                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                                            >
                                                <Users size={16} className="mr-2" />
                                                Assign Mentors
                                            </Buttons>
                                            <Buttons
                                                onClick={() => {/* TODO: Implement auto-assign */}}
                                                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                            >
                                                <Activity size={16} className="mr-2" />
                                                Auto-Assign
                                            </Buttons>
                                        </div>
                                    </div>

                                    {/* Mentor Assignment Table */}
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Mentor
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Assigned Students
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Capacity
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Last Assignment
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {mentors.map((mentor) => (
                                                    <tr key={mentor.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                <div className="flex-shrink-0 h-10 w-10">
                                                                    <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                                                                        <span className="text-sm font-medium text-orange-600">
                                                                            {mentor.firstName?.charAt(0)}{mentor.lastName?.charAt(0)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <div className="ml-4">
                                                                    <div className="text-sm font-medium text-gray-900">
                                                                        {mentor.firstName} {mentor.lastName}
                                                                    </div>
                                                                    <div className="text-sm text-gray-500">
                                                                        {mentor.email}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {/* TODO: Get actual assigned students count */}
                                                                3 students
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {/* TODO: Get actual capacity */}
                                                                5 students max
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                                mentor.status === 'active' 
                                                                    ? 'bg-green-100 text-green-800' 
                                                                    : mentor.status === 'disabled'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                                {mentor.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {/* TODO: Get actual last assignment date */}
                                                            1 week ago
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                            <div className="flex justify-end space-x-2">
                                                                <Buttons
                                                                    onClick={() => handleViewUserDetails(mentor)}
                                                                    className="text-blue-600 hover:text-blue-900"
                                                                >
                                                                    View Details
                                                                </Buttons>
                                                                <Buttons
                                                                    onClick={() => {/* TODO: Implement assign students */}}
                                                                    className="text-orange-600 hover:text-orange-900"
                                                                >
                                                                    Assign Students
                                                                </Buttons>
                                                                <Buttons
                                                                    onClick={() => {/* TODO: Implement view assignments */}}
                                                                    className="text-purple-600 hover:text-purple-900"
                                                                >
                                                                    View Assignments
                                                                </Buttons>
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

                    {activeTab === 'operations' && (
                        <div className="space-y-6">
                            {/* Cohort Management Section */}
                            <div className="bg-white shadow rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                                Cohort Management
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Create, update, and manage cohorts. Assign supervisors to cohorts.
                                            </p>
                                        </div>
                                        <div className="flex space-x-3">
                                            <Buttons
                                                onClick={() => {/* TODO: Implement create cohort */}}
                                                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                            >
                                                <Users size={16} className="mr-2" />
                                                Create Cohort
                                            </Buttons>
                                            <Buttons
                                                onClick={() => {/* TODO: Implement bulk actions */}}
                                                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                            >
                                                <Users size={16} className="mr-2" />
                                                Bulk Actions
                                            </Buttons>
                                        </div>
                                    </div>

                                    {/* Cohort Table */}
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Cohort Name
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Description
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Supervisors
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Students
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {cohorts.map((cohort) => (
                                                    <tr key={cohort.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {cohort.name}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="text-sm text-gray-900 max-w-xs truncate">
                                                                {cohort.description}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {cohort.supervisors?.length || 0} assigned
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {cohort.currentMembers || 0} students
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                                cohort.status === 'active' 
                                                                    ? 'bg-green-100 text-green-800' 
                                                                    : cohort.status === 'inactive'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                                {cohort.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                            <div className="flex justify-end space-x-2">
                                                                <Buttons
                                                                    onClick={() => handleViewCohortDetails(cohort)}
                                                                    className="text-blue-600 hover:text-blue-900"
                                                                >
                                                                    View Details
                                                                </Buttons>
                                                                <Buttons
                                                                    onClick={() => {/* TODO: Implement edit cohort */}}
                                                                    className="text-green-600 hover:text-green-900"
                                                                >
                                                                    Edit
                                                                </Buttons>
                                                                <Buttons
                                                                    onClick={() => {/* TODO: Implement assign supervisors */}}
                                                                    className="text-purple-600 hover:text-purple-900"
                                                                >
                                                                    Assign Supervisors
                                                                </Buttons>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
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
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
