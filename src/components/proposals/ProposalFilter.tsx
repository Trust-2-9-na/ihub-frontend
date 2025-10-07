import React from 'react';
type ProposalFilter = 'all' | 'pending' | 'approved' | 'rejected' | 'draft';

interface ProposalFilterProps {
  currentFilter: ProposalFilter;
  onFilterChange: (filter: ProposalFilter) => void;
  statusCounts: Record<ProposalFilter, number>;
}

export default function ProposalFilter({ 
  currentFilter, 
  onFilterChange, 
  statusCounts 
}: ProposalFilterProps) {
  const filters: { key: ProposalFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'draft', label: 'Draft' },
  ];

  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-2">
        {filters.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => onFilterChange(key)}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              currentFilter === key
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            {label} ({statusCounts[key]})
          </button>
        ))}
      </div>
    </div>
  );
}
