import React from 'react';
import Link from 'next/link';
import { FileText, BookOpen, Users, BarChart3, Clock } from 'lucide-react';
import { Buttons } from '../../components/buttons';

export default function QuickActions() {
  const quickActions = [
    {
      title: "Submit Proposals",
      description: "Submit your research proposals to available windows",
      icon: BookOpen,
      href: "/dashboard/student/proposals",
      color: "green",
      status: "available"
    },
    {
      title: "My Submissions",
      description: "View your submitted proposals and their status",
      icon: FileText,
      href: "/dashboard/student/submitted-proposals",
      color: "indigo",
      status: "available"
    },
    {
      title: "My Drafts",
      description: "Manage and submit your draft proposals",
      icon: Clock,
      href: "/dashboard/student/drafts",
      color: "yellow",
      status: "available"
    },
    {
      title: "My Projects",
      description: "Manage your approved projects",
      icon: BarChart3,
      href: "/projects",
      color: "purple",
      status: "coming-soon"
    },
    {
      title: "Team Members",
      description: "Connect with other students",
      icon: Users,
      href: "/dashboard/student/team",
      color: "orange",
      status: "coming-soon"
    },
    {
      title: "Cohort Details",
      description: "View your cohort members, mentors, and supervisors",
      icon: Users,
      href: "/dashboard/student/cohort/1", // This will be dynamic based on user's cohort
      color: "teal",
      status: "available"
    }
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      green: 'bg-green-50 border-green-200 hover:bg-green-100',
      indigo: 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100',
      yellow: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100',
      purple: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
      orange: 'bg-orange-50 border-orange-200 hover:bg-orange-100',
      teal: 'bg-teal-50 border-teal-200 hover:bg-teal-100'
    };
    return colorMap[color as keyof typeof colorMap] || 'bg-gray-50 border-gray-200 hover:bg-gray-100';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3 shadow-sm">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-800">Quick Actions</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickActions.map((action, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border-2 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-lg ${getColorClasses(action.color)} ${action.status === "coming-soon" ? "opacity-60" : ""}`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <action.icon size={24} className="text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 mb-1">
                  {action.title}
                </h3>
                <p className="text-xs text-gray-600 mb-2">
                  {action.description}
                </p>
                {action.status === "coming-soon" && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                    Coming Soon
                  </span>
                )}
              </div>
            </div>
            {action.status === "available" && (
              <div className="mt-3">
                <Link href={action.href}>
                  <Buttons
                    variant="outlined"
                    color="default"
                    size="small"
                    fullWidth
                  >
                    {action.title}
                  </Buttons>
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
