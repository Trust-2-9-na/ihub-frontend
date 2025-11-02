import React from 'react';

interface StatItem {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon?: React.ReactNode;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'red' | 'gray';
}

interface StatsOverviewProps {
  stats: StatItem[];
  title?: string;
  className?: string;
  columns?: 2 | 3 | 4 | 5 | 6;
}

export default function StatsOverview({
  stats,
  title,
  className = '',
  columns = 4
}: StatsOverviewProps) {
  const getColorClasses = (color: string = 'blue') => {
    const colorMap = {
      blue: 'from-blue-500 to-blue-600 bg-blue-50 text-blue-600',
      green: 'from-green-500 to-green-600 bg-green-50 text-green-600',
      orange: 'from-orange-500 to-orange-600 bg-orange-50 text-orange-600',
      purple: 'from-purple-500 to-purple-600 bg-purple-50 text-purple-600',
      red: 'from-red-500 to-red-600 bg-red-50 text-red-600',
      gray: 'from-gray-500 to-gray-600 bg-gray-50 text-gray-600'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  const getChangeColor = (changeType: string = 'neutral') => {
    const changeMap = {
      positive: 'text-green-600',
      negative: 'text-red-600',
      neutral: 'text-gray-600'
    };
    return changeMap[changeType as keyof typeof changeMap] || changeMap.neutral;
  };

  const getGridClasses = () => {
    const gridMap = {
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
      5: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
      6: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6'
    };
    return gridMap[columns] || gridMap[4];
  };

  return (
    <div className={`stats-overview ${className}`}>
      {title && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        </div>
      )}
      
      <div className={`grid ${getGridClasses()} gap-6`}>
        {stats.map((stat, index) => (
          <div key={index} className="stats-card p-6 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </p>
                {stat.change && (
                  <div className={`text-sm font-medium ${getChangeColor(stat.changeType)}`}>
                    {stat.change}
                  </div>
                )}
              </div>
              {stat.icon && (
                <div className={`p-3 bg-gradient-to-r ${getColorClasses(stat.color)} rounded-lg shadow-lg`}>
                  <div className="text-white">
                    {stat.icon}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
