import React, { useState, useEffect } from "react";
import DashboardLayout from '../../../../layouts/DashboardLayout.tsx';
import RoleRedirect from '../../../../guards/RoleRedirect';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  FileText,
  TrendingUp,
  Calendar,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { Buttons } from '../../../../components/buttons';

interface StatusSummary {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  draft: number;
}

interface RecentActivity {
  id: string;
  title: string;
  status: "pending" | "approved" | "rejected" | "draft";
  date: string;
  action: string;
}

export default function ProposalsStatus() {
  const [statusSummary, setStatusSummary] = useState<StatusSummary>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    draft: 0
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockStatusSummary: StatusSummary = {
      total: 4,
      pending: 1,
      approved: 1,
      rejected: 1,
      draft: 1
    };

    const mockRecentActivity: RecentActivity[] = [
      {
        id: "1",
        title: "AI-Powered Learning Management System",
        status: "pending",
        date: "2024-01-15",
        action: "Submitted for review"
      },
      {
        id: "2",
        title: "Sustainable Energy Solutions",
        status: "approved",
        date: "2024-01-10",
        action: "Approved by committee"
      },
      {
        id: "3",
        title: "Mobile Health Application",
        status: "rejected",
        date: "2023-12-20",
        action: "Rejected - insufficient budget justification"
      },
      {
        id: "4",
        title: "Blockchain Voting System",
        status: "draft",
        date: "2024-01-20",
        action: "Draft saved"
      }
    ];

    setTimeout(() => {
      setStatusSummary(mockStatusSummary);
      setRecentActivity(mockRecentActivity);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock size={20} className="text-yellow-600" />;
      case "approved":
        return <CheckCircle size={20} className="text-green-600" />;
      case "rejected":
        return <XCircle size={20} className="text-red-600" />;
      case "draft":
        return <FileText size={20} className="text-gray-600" />;
      default:
        return <Clock size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      case "draft":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const statusCards = [
    {
      title: "Total Proposals",
      value: statusSummary.total,
      icon: <FileText size={24} className="text-blue-600" />,
      color: "bg-blue-50 border-blue-200",
      textColor: "text-blue-800"
    },
    {
      title: "Pending Review",
      value: statusSummary.pending,
      icon: <Clock size={24} className="text-yellow-600" />,
      color: "bg-yellow-50 border-yellow-200",
      textColor: "text-yellow-800"
    },
    {
      title: "Approved",
      value: statusSummary.approved,
      icon: <CheckCircle size={24} className="text-green-600" />,
      color: "bg-green-50 border-green-200",
      textColor: "text-green-800"
    },
    {
      title: "Rejected",
      value: statusSummary.rejected,
      icon: <XCircle size={24} className="text-red-600" />,
      color: "bg-red-50 border-red-200",
      textColor: "text-red-800"
    }
  ];

  if (loading) {
    return (
      <RoleRedirect allowedRoles={["student"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50 p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Proposal Status Overview</h1>
                <p className="text-gray-600 mt-2">
                  Track the status of your submitted proposals
                </p>
              </div>
              <div className="flex space-x-3">
                <Buttons
                  onClick={() => window.location.href = '/dashboard/student/application'}
                  variant="contained"
                  color="primary"
                  size="medium"
                >
                  <FileText size={20} />
                  <span>New Proposal</span>
                </Buttons>
              </div>
            </div>
          </div>

          {/* Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statusCards.map((card, index) => (
              <div key={index} className={`p-6 rounded-lg border ${card.color}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm font-medium ${card.textColor}`}>{card.title}</p>
                    <p className={`text-2xl font-bold ${card.textColor}`}>{card.value}</p>
                  </div>
                  <div className="opacity-60">
                    {card.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Success Rate */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Success Rate</h2>
              <TrendingUp size={20} className="text-green-600" />
            </div>
            <div className="flex items-center">
              <div className="flex-1 bg-gray-200 rounded-full h-3 mr-4">
                <div 
                  className="bg-green-600 h-3 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${statusSummary.total > 0 ? (statusSummary.approved / statusSummary.total) * 100 : 0}%` 
                  }}
                ></div>
              </div>
              <span className="text-lg font-semibold text-gray-900">
                {statusSummary.total > 0 ? Math.round((statusSummary.approved / statusSummary.total) * 100) : 0}%
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {statusSummary.approved} out of {statusSummary.total} proposals approved
            </p>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h2>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    {getStatusIcon(activity.status)}
                    <div className="ml-3">
                      <h3 className="font-medium text-gray-900">{activity.title}</h3>
                      <p className="text-sm text-gray-600">{activity.action}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(activity.status)} mr-3`}>
                      <span className="capitalize">{activity.status}</span>
                    </div>
                    <div className="text-sm text-gray-500 flex items-center">
                      <Calendar size={14} className="mr-1" />
                      {new Date(activity.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 flex flex-wrap gap-4">
            <Buttons 
              onClick={() => window.location.href = '/dashboard/student/proposals'}
              variant="contained"
              color="primary"
              size="medium"
            >
              View All Proposals
            </Buttons>
            <Buttons 
              onClick={() => window.location.href = '/dashboard/student/application'}
              variant="contained"
              color="primary"
              size="medium"
            >
              Submit New Proposal
            </Buttons>
          </div>
        </div>
      </DashboardLayout>
    </RoleRedirect>
  );
}
