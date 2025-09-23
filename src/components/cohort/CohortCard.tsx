import React from "react";

interface CohortCardProps {
  name: string;
  members: number;
  onViewDetails?: () => void;
}

export default function CohortCard({ name, members, onViewDetails }: CohortCardProps) {
  return (
    <div className="bg-blue-200 rounded-lg shadow p-6 flex flex-col justify-between hover:shadow-md transition">
      <div>
        <h2 className="text-xl font-semibold">{name}</h2>
        <p className="text-gray-500">{members} Members</p>
      </div>
      <button
        className="mt-4 text-blue-600 hover:underline text-sm"
        onClick={onViewDetails}
      >
        View Details
      </button>
    </div>
  );
}
