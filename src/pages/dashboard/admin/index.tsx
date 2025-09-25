// admin/index.tsx
import React, { useState, useEffect } from "react";
import DashboardLayout from "../../../layouts/DashboardLayout";
import ProtectedRoute from "../../../guards/ProtectedRoute";
import CohortList from "../../../components/cohort/CohortList";
import { dummyCohorts } from "../../../data-providers/dummyCohorts";

export default function AdminDashboard() {
    const [loading, setLoading] = useState(true);
    const [cohorts, setCohorts] = useState<{ id: number; name: string; members: number }[]>([]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setCohorts(dummyCohorts);
            setLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);


    return (
        <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-blue-700">Welcome, Admin!</h1>
                    <p className="text-gray-600">This is your dashboard placeholder.</p>
                </div>

                <CohortList cohorts={cohorts} loading={loading} />
            </DashboardLayout>
        </ProtectedRoute>
    );
}