// Admin Page Access Test Component
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Buttons } from '../../components/buttons/index';
import { Shield, UserCog, CheckCircle, XCircle, ArrowRight } from 'lucide-react';

const AdminAccessTest = () => {
  const { user } = useAuth();
  const router = useRouter();

  const systemAdminPages = [
    { path: '/dashboard/admin/system', name: 'System Admin Dashboard', description: 'Main system admin dashboard' },
    { path: '/dashboard/admin/system/users', name: 'System Users', description: 'Full CRUD user management' },
    { path: '/dashboard/admin/system/logs', name: 'System Activity Logs', description: 'View all system activity logs' }
  ];

  const operationsAdminPages = [
    { path: '/dashboard/admin/operations', name: 'Operations Admin Dashboard', description: 'Main operations admin dashboard' },
    { path: '/dashboard/admin/operations/users', name: 'Operations Users', description: 'Read-only user view' },
    { path: '/dashboard/admin/operations/cohorts', name: 'Operations Cohorts', description: 'Full CRUD cohort management' },
    { path: '/dashboard/admin/operations/proposals', name: 'Operations Proposals', description: 'Full CRUD proposal management' },
    { path: '/dashboard/admin/operations/submission-windows', name: 'Operations Submission Windows', description: 'Full CRUD submission windows' }
  ];

  const testPageAccess = (path: string) => {
    router.push(path);
  };

  const getExpectedAccess = (path: string) => {
    if (path.includes('/system/')) {
      return user?.adminType === 'SystemAdmin' ? 'ALLOWED' : 'DENIED';
    }
    if (path.includes('/operations/')) {
      return user?.adminType === 'OpsAdmin' ? 'ALLOWED' : 'DENIED';
    }
    return 'ALLOWED'; // Main admin pages
  };

  const renderPageList = (pages: any[], title: string, icon: React.ReactNode) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-4">
        {icon}
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="space-y-3">
        {pages.map((page) => {
          const expectedAccess = getExpectedAccess(page.path);
          const isAllowed = expectedAccess === 'ALLOWED';
          
          return (
            <div key={page.path} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium text-gray-900">{page.name}</h4>
                  {isAllowed ? (
                    <CheckCircle size={16} className="text-green-500" />
                  ) : (
                    <XCircle size={16} className="text-red-500" />
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-1">{page.description}</p>
                <p className="text-xs text-gray-500 mt-1">Path: {page.path}</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  isAllowed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {expectedAccess}
                </span>
                <Buttons
                  onClick={() => testPageAccess(page.path)}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-800"
                  disabled={!isAllowed}
                >
                  Test
                  <ArrowRight size={14} className="ml-1" />
                </Buttons>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <XCircle size={64} className="mx-auto text-red-400 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You need admin privileges to access this test page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Page Access Test</h1>
          <p className="text-gray-600 mb-4">
            Test the access control for different admin page types based on your admin role.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                {user.adminType === 'SystemAdmin' ? (
                  <Shield size={20} className="text-purple-600" />
                ) : (
                  <UserCog size={20} className="text-blue-600" />
                )}
              </div>
              <div>
                <h4 className="text-sm font-medium text-blue-800">
                  Current User: {user.username}
                </h4>
                <p className="text-sm text-blue-700 mt-1">
                  Role: {user.role} | Admin Type: {user.adminType}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* System Admin Pages */}
        {renderPageList(
          systemAdminPages,
          'System Admin Pages',
          <Shield size={20} className="text-purple-600" />
        )}

        {/* Operations Admin Pages */}
        {renderPageList(
          operationsAdminPages,
          'Operations Admin Pages',
          <UserCog size={20} className="text-blue-600" />
        )}

        {/* Test Results */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Test Instructions</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <p>1. Click "Test" on each page to verify access</p>
            <p>2. System Admins should only access system pages</p>
            <p>3. Operations Admins should only access operations pages</p>
            <p>4. Cross-access should be denied by PrivilegeGuard</p>
            <p>5. Check browser console for any errors</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAccessTest;
