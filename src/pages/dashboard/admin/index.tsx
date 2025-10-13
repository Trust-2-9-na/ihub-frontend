// admin/index.tsx - Fallback redirect page for admin dashboard
// This page should rarely be reached as middleware handles the redirect
import { useEffect } from "react";
import { useAuth } from '../../../context/AuthContext';
import LoadingSpinner from "../../../components/common/LoadingSpinner";

export default function AdminDashboard() {
    const { user } = useAuth();

    useEffect(() => {
        // Fallback redirect if middleware doesn't work
        if (typeof window !== 'undefined' && user) {
            if (user.adminType === 'SystemAdmin') {
                window.location.href = '/dashboard/admin/system';
            } else {
                // Default to operations admin for OpsAdmin or unknown adminType
                window.location.href = '/dashboard/admin/operations';
            }
        }
    }, [user]);

    // Show loading while redirecting
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <LoadingSpinner size="lg" />
                <p className="mt-4 text-gray-600">Redirecting to your admin dashboard...</p>
                {process.env.NODE_ENV === 'development' && (
                    <p className="mt-2 text-sm text-gray-500">
                        User: {user?.username} | Role: {user?.role} | AdminType: {user?.adminType}
                    </p>
                )}
            </div>
        </div>
    );
}
