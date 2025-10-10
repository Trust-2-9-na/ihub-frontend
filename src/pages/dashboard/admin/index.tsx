// admin/index.tsx - Main admin dashboard that redirects based on admin type
import React, { useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useRouter } from "next/router";
import LoadingSpinner from "../../../components/common/LoadingSpinner";

export default function AdminDashboard() {
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user && user.role === 'admin') {
            // Redirect based on admin type
            if (user.adminType === 'SystemAdmin') {
                router.replace('/dashboard/admin/system');
            } else if (user.adminType === 'OpsAdmin') {
                router.replace('/dashboard/admin/operations');
            } else {
                // Default to operations admin if adminType is not specified
                router.replace('/dashboard/admin/operations');
            }
        }
    }, [user, router]);

    // Show loading while redirecting
    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <LoadingSpinner size="large" />
                <p className="mt-4 text-gray-600">Redirecting to your admin dashboard...</p>
                                </div>
                            </div>
    );
}