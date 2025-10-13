// Dashboard index page - handles redirects with fallback
import React, { useEffect, useState } from "react";
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from "../../components/common/LoadingSpinner";

export default function DashboardIndex() {
    const { user, isLoading } = useAuth();
    const [redirectAttempted, setRedirectAttempted] = useState(false);

    useEffect(() => {
        // Only attempt redirect if user data is loaded and we haven't tried yet
        if (!isLoading && user && !redirectAttempted) {
            setRedirectAttempted(true);
            console.log('🔄 Fallback redirect for user:', user);
            
            if (user.role === 'admin') {
                if (user.adminType === 'SystemAdmin') {
                    console.log('👑 Redirecting SystemAdmin to system dashboard');
                    window.location.href = '/dashboard/admin/system';
                } else {
                    console.log('👑 Redirecting OpsAdmin to operations dashboard');
                    window.location.href = '/dashboard/admin/operations';
                }
            } else {
                console.log('👤 Redirecting user to role dashboard:', user.role);
                window.location.href = `/dashboard/${user.role}`;
            }
        }
    }, [user, isLoading, redirectAttempted]);

    // Show loading while redirecting
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <LoadingSpinner size="lg" />
                <p className="mt-4 text-gray-600">Redirecting to your dashboard...</p>
                {process.env.NODE_ENV === 'development' && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 max-w-md">
                        <p className="text-sm text-blue-800">
                            <strong>Debug Info:</strong>
                        </p>
                        <p className="text-sm text-blue-700">
                            Loading: {isLoading ? 'Yes' : 'No'}
                        </p>
                        <p className="text-sm text-blue-700">
                            User: {user?.username || 'Not loaded'}
                        </p>
                        <p className="text-sm text-blue-700">
                            Role: {user?.role || 'Not loaded'}
                        </p>
                        <p className="text-sm text-blue-700">
                            AdminType: {user?.adminType || 'Not set'}
                        </p>
                        <p className="text-sm text-blue-600 mt-2">
                            Expected redirect: {user?.role === 'admin' 
                                ? (user?.adminType === 'SystemAdmin' ? '/dashboard/admin/system' : '/dashboard/admin/operations')
                                : `/dashboard/${user?.role}`
                            }
                        </p>
                        <p className="text-sm text-blue-600">
                            Redirect attempted: {redirectAttempted ? 'Yes' : 'No'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
