// src/pages/dashboard.tsx
import React from "react";
import DashboardLayout from "../layouts/DashboardLayout";

export default function DashboardPage() {
  const cohorts = [
    { id: 1, name: "Cohort Alpha", members: 12 },
    { id: 2, name: "Cohort Beta", members: 8 },
    { id: 3, name: "Cohort Gamma", members: 15 },
  ];

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold mb-6">Cohorts Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cohorts.map((cohort) => (
          <div
            key={cohort.id}
            className="bg-white rounded shadow p-6 flex flex-col items-start"
          >
            <div className="text-xl font-semibold mb-2">{cohort.name}</div>
            <div className="text-gray-600 mb-4">{cohort.members} Members</div>
            <button className="text-blue-600 hover:underline text-sm">
              View Details
            </button>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
