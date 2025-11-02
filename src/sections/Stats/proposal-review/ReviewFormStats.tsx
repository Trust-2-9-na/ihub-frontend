import React from 'react';
import { FileText, Clock, CheckCircle, XCircle, Users, TrendingUp } from 'lucide-react';
import { ProposalReviewStats } from '../../../types/proposalReview';

interface ReviewFormStatsProps {
  stats: ProposalReviewStats | null;
}

export default function ReviewFormStats({ stats }: ReviewFormStatsProps) {
  // Provide default values when stats is null
  const safeStats = stats || {
    totalProposals: 0,
    pendingProposals: 0,
    approvedProposals: 0,
    rejectedProposals: 0,
    totalWindows: 0,
    averageReviewTime: 0
  };

  const statCards = [
    {
      title: 'Total Proposals',
      value: safeStats.totalProposals,
      icon: <FileText className="w-6 h-6" />,
      color: 'blue',
      bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100',
      textColor: 'text-blue-600'
    },
    {
      title: 'Pending Reviews',
      value: safeStats.pendingProposals,
      icon: <Clock className="w-6 h-6" />,
      color: 'yellow',
      bgColor: 'bg-gradient-to-br from-yellow-50 to-yellow-100',
      textColor: 'text-yellow-600'
    },
    {
      title: 'Approved',
      value: safeStats.approvedProposals,
      icon: <CheckCircle className="w-6 h-6" />,
      color: 'green',
      bgColor: 'bg-gradient-to-br from-green-50 to-green-100',
      textColor: 'text-green-600'
    },
    {
      title: 'Rejected',
      value: safeStats.rejectedProposals,
      icon: <XCircle className="w-6 h-6" />,
      color: 'red',
      bgColor: 'bg-gradient-to-br from-red-50 to-red-100',
      textColor: 'text-red-600'
    },
    {
      title: 'Active Windows',
      value: safeStats.totalWindows,
      icon: <Users className="w-6 h-6" />,
      color: 'purple',
      bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100',
      textColor: 'text-purple-600'
    },
    {
      title: 'Avg Review Time',
      value: `${safeStats.averageReviewTime}h`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'indigo',
      bgColor: 'bg-gradient-to-br from-indigo-50 to-indigo-100',
      textColor: 'text-indigo-600'
    }
  ];

  const statusCards = [
    {
      title: 'Pending',
      value: safeStats.pendingProposals,
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700'
    },
    {
      title: 'Approved',
      value: safeStats.approvedProposals,
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      title: 'Rejected',
      value: safeStats.rejectedProposals,
      bgColor: 'bg-red-50',
      textColor: 'text-red-700'
    }
  ];

  return (
    <div className="relative overflow-hidden bg-white shadow-2xl rounded-3xl border border-gray-100">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-100/30 to-indigo-100/30 rounded-full -translate-y-20 translate-x-20"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-purple-100/30 to-pink-100/30 rounded-full translate-y-16 -translate-x-16"></div>
      
      <div className="relative px-8 py-8">
        <div className="flex items-center space-x-4 mb-8">
          <div className="relative">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white animate-pulse"></div>
          </div>
          <div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-blue-900 bg-clip-text text-transparent">
              Review Statistics
            </h3>
            <p className="text-sm text-gray-500 font-medium">Real-time overview of your review workload</p>
          </div>
        </div>
        
        {/* Main Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {statCards.map((card, index) => (
            <div 
              key={card.title} 
              className={`group relative ${card.bgColor} rounded-lg p-4 border border-gray-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 overflow-hidden`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Card background decoration */}
              <div className="absolute top-0 right-0 w-8 h-8 bg-white/20 rounded-full -translate-y-4 translate-x-4"></div>
              <div className="absolute bottom-0 left-0 w-6 h-6 bg-white/10 rounded-full translate-y-3 -translate-x-3"></div>
              
              <div className="relative flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 mb-1 group-hover:text-gray-700 transition-colors duration-300">
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 group-hover:text-gray-800 transition-colors duration-300">
                    {card.value}
                  </p>
                  <div className="mt-1 flex items-center space-x-1">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-gray-500 font-medium">Live</span>
                  </div>
                </div>
                <div className={`p-3 bg-gradient-to-br ${card.color === 'blue' ? 'from-blue-500 to-blue-600' : 
                  card.color === 'yellow' ? 'from-yellow-500 to-yellow-600' :
                  card.color === 'green' ? 'from-green-500 to-green-600' :
                  card.color === 'red' ? 'from-red-500 to-red-600' :
                  card.color === 'purple' ? 'from-purple-500 to-purple-600' :
                  'from-indigo-500 to-indigo-600'} rounded-lg shadow-lg group-hover:shadow-xl transition-all duration-300`}>
                  <div className="text-white">
                    {card.icon}
                  </div>
                </div>
              </div>
              
              {/* Hover effect overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
            </div>
          ))}
        </div>

        {/* Status Overview */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg shadow-lg">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900">Review Status Overview</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {statusCards.map((card) => (
              <div key={card.title} className="group relative overflow-hidden bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full ${card.bgColor.replace('50', '400')} shadow-sm`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-gray-700">{card.title}</span>
                      <span className="text-xs text-gray-500">Proposals</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`text-2xl font-bold ${card.textColor}`}>
                      {card.value.toLocaleString()}
                    </span>
                    <div className={`text-xs font-medium ${card.textColor} opacity-75`}>
                      {safeStats.totalProposals > 0 ? ((card.value / safeStats.totalProposals) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="mt-3 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`h-full ${card.bgColor.replace('50', '400')} rounded-full transition-all duration-500 ease-out`}
                    style={{ width: `${safeStats.totalProposals > 0 ? (card.value / safeStats.totalProposals) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
