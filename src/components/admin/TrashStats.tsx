import React from 'react';
import { TrashStats as TrashStatsType } from '../../types/trash';
import { Trash2, Users, FileText, Calendar, Clock } from 'lucide-react';

interface TrashStatsProps {
  stats: TrashStatsType;
  loading?: boolean;
}

export default function TrashStats({ stats, loading = false }: TrashStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-gray-300 rounded-md p-3 w-12 h-12"></div>
              <div className="ml-4 flex-1">
                <div className="h-4 bg-gray-300 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-300 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Deleted',
      value: stats.totalDeleted,
      icon: <Trash2 className="h-6 w-6 text-white" />,
      bgColor: 'bg-red-500',
      textColor: 'text-red-600'
    },
    {
      title: 'Deleted Cohorts',
      value: stats.deletedCohorts,
      icon: <Users className="h-6 w-6 text-white" />,
      bgColor: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Deleted Proposals',
      value: stats.deletedProposals,
      icon: <FileText className="h-6 w-6 text-white" />,
      bgColor: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'Recently Deleted',
      value: stats.recentlyDeleted,
      icon: <Clock className="h-6 w-6 text-white" />,
      bgColor: 'bg-purple-500',
      textColor: 'text-purple-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
      {statCards.map((card, index) => (
        <div key={index} className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className={`flex-shrink-0 ${card.bgColor} rounded-md p-3`}>
              {card.icon}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">{card.title}</p>
              <p className={`text-2xl font-semibold ${card.textColor}`}>
                {card.value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}


