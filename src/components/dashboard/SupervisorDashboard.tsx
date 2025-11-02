import React from 'react';

import { Buttons } from '../buttons/index';
interface SupervisorDashboardProps {
  supervisor: {
    name: string;
    email: string;
    department?: string;
  };
  stats: Array<{
    label: string;
    value: string | number;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
  }>;
  cohorts: Array<{
    id: string;
    name: string;
    studentCount: number;
    status: 'active' | 'inactive' | 'upcoming';
  }>;
  recentProposals: Array<{
    id: string;
    title: string;
    student: string;
    status: 'pending' | 'approved' | 'rejected' | 'under_review';
    submittedAt: string;
  }>;
  className?: string;
}

export default function SupervisorDashboard({
  supervisor,
  stats,
  cohorts,
  recentProposals,
  className = ''
}: SupervisorDashboardProps) {
  const getStatusBadge = (status: string) => {
    const statusMap = {
      active: 'badge-success',
      inactive: 'badge-neutral',
      upcoming: 'badge-info',
      pending: 'badge-warning',
      approved: 'badge-success',
      rejected: 'badge-error',
      under_review: 'badge-info'
    };
    return statusMap[status as keyof typeof statusMap] || 'badge-neutral';
  };

  const getStatusLabel = (status: string) => {
    const labelMap = {
      active: 'Active',
      inactive: 'Inactive',
      upcoming: 'Upcoming',
      pending: 'Pending Review',
      approved: 'Approved',
      rejected: 'Rejected',
      under_review: 'Under Review'
    };
    return labelMap[status as keyof typeof labelMap] || status;
  };

  return (
    <div className={`supervisor-dashboard space-y-6 ${className}`}>
      {/* Welcome Section */}
      <div className="bg-background-primary rounded-xl shadow-soft border border-border-primary p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary mb-2">
              Welcome, {supervisor.name}!
            </h1>
            <p className="text-text-secondary">
              {supervisor.department ? `Department: ${supervisor.department}` : 'Supervisor Dashboard'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {supervisor.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-background-primary rounded-xl shadow-soft border border-border-primary p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-secondary mb-1">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold text-text-primary">
                  {stat.value}
                </p>
                {stat.change && (
                  <p className={`text-sm font-medium ${
                    stat.changeType === 'positive' ? 'text-green-600' :
                    stat.changeType === 'negative' ? 'text-red-600' :
                    'text-gray-600'
                  }`}>
                    {stat.change}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cohorts Overview */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Your Cohorts</h3>
            <div className="card-actions">
              <Buttons variant="contained" color="add">
                View All
              </Buttons>
            </div>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {cohorts.map((cohort) => (
                <div key={cohort.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {cohort.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {cohort.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {cohort.studentCount} students
                      </p>
                    </div>
                  </div>
                  <span className={`badge ${getStatusBadge(cohort.status)}`}>
                    {getStatusLabel(cohort.status)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Proposals */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Proposals</h3>
            <div className="card-actions">
              <Buttons variant="contained" color="add">
                View All
              </Buttons>
            </div>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {recentProposals.map((proposal) => (
                <div key={proposal.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {proposal.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      by {proposal.student}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className={`badge ${getStatusBadge(proposal.status)}`}>
                        {getStatusLabel(proposal.status)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {proposal.submittedAt}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
