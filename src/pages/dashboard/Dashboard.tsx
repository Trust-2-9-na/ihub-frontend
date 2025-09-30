import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import DashboardGuard from "../../guards/DashboardGuard";
import CohortList from "../../components/cohort/CohortList";
import { dummyCohorts } from "../../data-providers/dummyCohorts";
import AuthDebugger from "../../components/debug/AuthDebugger";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [cohorts, setCohorts] = useState<typeof dummyCohorts>([]);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setCohorts(dummyCohorts);
      setLoading(false);
    }, 2000);
  }, []);

  return (
    <DashboardGuard>
      <DashboardLayout>
        <AuthDebugger />
        <h1 className="text-2xl font-bold mb-4 text-blue-700">Cohorts</h1>
        <CohortList cohorts={cohorts} loading={loading} onViewDetails={(cohort) => alert(`Viewing ${cohort.name}`)} />
      </DashboardLayout>
    </DashboardGuard>
  );
}
