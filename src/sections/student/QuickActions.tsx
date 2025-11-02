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

  const getColorClasses = (color: string, status: string) => {
    const colorMap = {
      green: 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-300/50 hover:from-green-100 hover:to-emerald-100 hover:border-green-400',
      indigo: 'bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-300/50 hover:from-indigo-100 hover:to-blue-100 hover:border-indigo-400',
      yellow: 'bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-300/50 hover:from-yellow-100 hover:to-amber-100 hover:border-yellow-400',
      purple: 'bg-gradient-to-br from-purple-50 to-pink-50 border-purple-300/50 hover:from-purple-100 hover:to-pink-100 hover:border-purple-400',
      orange: 'bg-gradient-to-br from-orange-50 to-amber-50 border-orange-300/50 hover:from-orange-100 hover:to-amber-100 hover:border-orange-400',
      teal: 'bg-gradient-to-br from-teal-50 to-cyan-50 border-teal-300/50 hover:from-teal-100 hover:to-cyan-100 hover:border-teal-400'
    };
    const defaultColor = 'bg-gradient-to-br from-gray-50 to-slate-50 border-gray-300/50 hover:from-gray-100 hover:to-slate-100 hover:border-gray-400';
    
    if (status === 'coming-soon') {
      return `${colorMap[color as keyof typeof colorMap] || defaultColor} opacity-50 cursor-not-allowed`;
    }
    return colorMap[color as keyof typeof colorMap] || defaultColor;
  };

  const getIconColor = (color: string, status: string) => {
    if (status === 'coming-soon') return 'text-gray-400';
    
    const colorMap = {
      green: 'text-green-600',
      indigo: 'text-indigo-600',
      yellow: 'text-yellow-600',
      purple: 'text-purple-600',
      orange: 'text-orange-600',
      teal: 'text-teal-600'
    };
    return colorMap[color as keyof typeof colorMap] || 'text-gray-600';
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-8">
      <div className="flex items-center mb-8">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4 shadow-lg shadow-blue-500/30">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Quick Actions</h2>
          <p className="text-sm text-gray-500 mt-0.5">Access your most important tasks</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {quickActions.map((action, index) => (
          <div
            key={index}
            className={`group relative p-5 rounded-xl  transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-xl ${getColorClasses(action.color, action.status)}`}
          >
            <div className="flex items-start space-x-4 mb-4">
              <div className={`flex-shrink-0 w-11 h-11 rounded-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${action.status === 'coming-soon' ? 'bg-gray-100' : 'bg-white shadow-sm'}`}>
                <action.icon size={22} className={getIconColor(action.color, action.status)} />
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <h3 className="text-base font-bold text-gray-900 mb-1.5">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {action.description}
                </p>
              </div>
            </div>

            {action.status === "coming-soon" && (
              <div className="flex items-center space-x-2 mb-4">
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-200/80 text-gray-600 border border-gray-300/50">
                  Coming Soon
                </span>
              </div>
            )}

            {action.status === "available" && (
              <div className="mt-4">
                <Link href={action.href}>
                  <Buttons
                    variant="text"
                    color="primary"
                    size="medium"
                    fullWidth
                    className="transition-all duration-200 hover:shadow-md"
                  >
                    Open {action.title}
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
