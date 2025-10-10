// Dashboard index page - redirects to appropriate role-based dashboard
import React, { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/router";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { getDashboardPath } from "../../lib/utils/dashboard";

export default function DashboardIndex() {
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user) {
            // Redirect to appropriate dashboard based on role and adminType
            const redirectPath = getDashboardPath(user.role, user.adminType);
            router.replace(redirectPath);
        }
    }, [user, router]);

    // Show loading while redirecting
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <LoadingSpinner size="large" />
                <p className="mt-4 text-gray-600">Redirecting to your dashboard...</p>
            </div>
        </div>
    );
}
