import React from 'react';
import { Calendar, Clock, User, Building, TrendingUp, BarChart3, Users, UserCheck, GraduationCap } from 'lucide-react';

interface CohortOverviewProps {
  cohort: any;
  loading: boolean;
  onRefresh: () => void;
}

export default function CohortOverview({ cohort, loading, onRefresh }: CohortOverviewProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateDaysRemaining = () => {
    const endDate = new Date(cohort.endDate);
    const today = new Date();
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const calculateProgressPercentage = () => {
    const startDate = new Date(cohort.startDate);
    const endDate = new Date(cohort.endDate);
    const today = new Date();
    
    const totalDuration = endDate.getTime() - startDate.getTime();
    const elapsed = today.getTime() - startDate.getTime();
    
    return Math.min(Math.max((elapsed / totalDuration) * 100, 0), 100);
  };

  const progressPercentage = calculateProgressPercentage();
  const daysRemaining = calculateDaysRemaining();

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{cohort.name || 'Cohort Overview'}</h2>
            <p className="text-gray-600">Comprehensive overview of cohort information and progress</p>
          </div>
          <div className="hidden sm:block">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-blue-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{cohort.memberCount}</div>
                <div className="text-sm text-gray-500">Total Members</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cohort Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Basic Information */}
        <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center mb-6">
            <div className="bg-blue-100 rounded-lg p-3 mr-4">
              <Building size={24} className="text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Basic Information</h3>
          </div>
          <div className="space-y-6">
            <div className="group">
              <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Department</label>
              <p className="text-base text-gray-900 font-medium">{cohort.department}</p>
            </div>
            <div className="group">
              <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Created By</label>
              <p className="text-base text-gray-900 font-medium">{cohort.createdBy}</p>
            </div>
            <div className="group">
              <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Created Date</label>
              <p className="text-base text-gray-900 font-medium">{formatDate(cohort.createdAt)}</p>
            </div>
            <div className="group">
              <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Last Updated</label>
              <p className="text-base text-gray-900 font-medium">{formatDate(cohort.updatedAt)}</p>
            </div>
          </div>
        </div>

        {/* Timeline Information */}
        <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center mb-6">
            <div className="bg-green-100 rounded-lg p-3 mr-4">
              <Calendar size={24} className="text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Timeline</h3>
          </div>
          <div className="space-y-6">
            <div className="group">
              <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Start Date</label>
              <p className="text-base text-gray-900 font-medium">{formatDate(cohort.startDate)}</p>
            </div>
            <div className="group">
              <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">End Date</label>
              <p className="text-base text-gray-900 font-medium">{formatDate(cohort.endDate)}</p>
            </div>
            <div className="group">
              <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Duration</label>
              <p className="text-base text-gray-900 font-medium">
                {Math.ceil((new Date(cohort.endDate).getTime() - new Date(cohort.startDate).getTime()) / (1000 * 60 * 60 * 24))} days
              </p>
            </div>
            <div className="group">
              <label className="block text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Days Remaining</label>
              <div className="flex items-center">
                <p className={`text-lg font-bold ${daysRemaining > 30 ? 'text-green-600' : daysRemaining > 7 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {daysRemaining} days
                </p>
                {daysRemaining <= 7 && (
                  <span className="ml-2 px-2 py-1 bg-red-100 text-red-600 text-xs font-medium rounded-full">
                    Urgent
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm">
        <div className="flex items-center mb-8">
          <div className="bg-purple-100 rounded-lg p-3 mr-4">
            <TrendingUp size={24} className="text-purple-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">Progress Overview</h3>
        </div>
        
        <div className="space-y-8">
          {/* Overall Progress */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-100">
            <div className="flex items-center justify-between mb-4">
              <span className="text-base font-semibold text-gray-800">Overall Progress</span>
              <span className="text-lg font-bold text-gray-900">{progressPercentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-white rounded-full h-4 shadow-inner">
              <div 
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-purple-600 h-4 rounded-full transition-all duration-700 ease-out shadow-sm"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {progressPercentage < 25 ? 'Getting Started' : 
               progressPercentage < 50 ? 'In Progress' : 
               progressPercentage < 75 ? 'Halfway There' : 
               progressPercentage < 90 ? 'Almost Complete' : 'Nearly Finished'}
            </div>
          </div>

          {/* Member Capacity */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-100">
            <div className="flex items-center justify-between mb-4">
              <span className="text-base font-semibold text-gray-800">Member Capacity</span>
              <span className="text-lg font-bold text-gray-900">
                {cohort.memberCount} / {cohort.maxMembers}
              </span>
            </div>
            <div className="w-full bg-white rounded-full h-4 shadow-inner">
              <div 
                className="bg-gradient-to-r from-green-500 to-emerald-600 h-4 rounded-full transition-all duration-700 ease-out shadow-sm"
                style={{ width: `${(cohort.memberCount / cohort.maxMembers) * 100}%` }}
              ></div>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {cohort.memberCount === cohort.maxMembers ? 'At Capacity' : 
               cohort.memberCount / cohort.maxMembers > 0.8 ? 'Nearly Full' : 
               cohort.memberCount / cohort.maxMembers > 0.5 ? 'Moderate' : 'Available Space'}
            </div>
          </div>

          {/* Member Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200 hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-1">Students</p>
                  <p className="text-3xl font-bold text-blue-900">{cohort.students}</p>
                  <p className="text-xs text-blue-500 mt-1">Active Learners</p>
                </div>
                <div className="bg-blue-200 rounded-lg p-3 group-hover:bg-blue-300 transition-colors duration-300">
                  <GraduationCap className="text-blue-600" size={28} />
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200 hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-purple-600 uppercase tracking-wide mb-1">Supervisors</p>
                  <p className="text-3xl font-bold text-purple-900">{cohort.supervisors}</p>
                  <p className="text-xs text-purple-500 mt-1">Academic Guides</p>
                </div>
                <div className="bg-purple-200 rounded-lg p-3 group-hover:bg-purple-300 transition-colors duration-300">
                  <UserCheck className="text-purple-600" size={28} />
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200 hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-green-600 uppercase tracking-wide mb-1">Mentors</p>
                  <p className="text-3xl font-bold text-green-900">{cohort.mentors}</p>
                  <p className="text-xs text-green-500 mt-1">Industry Experts</p>
                </div>
                <div className="bg-green-200 rounded-lg p-3 group-hover:bg-green-300 transition-colors duration-300">
                  <Users className="text-green-600" size={28} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm">
        <div className="flex items-center mb-8">
          <div className="bg-orange-100 rounded-lg p-3 mr-4">
            <BarChart3 size={24} className="text-orange-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">Quick Actions</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <button className="group p-6 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl border border-blue-200 hover:border-blue-300 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <div className="text-center">
              <div className="bg-blue-200 group-hover:bg-blue-300 rounded-lg p-3 w-fit mx-auto mb-4 transition-colors duration-300">
                <GraduationCap className="text-blue-600" size={28} />
              </div>
              <p className="text-base font-semibold text-blue-900 mb-1">Assign Students</p>
              <p className="text-xs text-blue-600">Add new learners</p>
            </div>
          </button>
          
          <button className="group p-6 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl border border-purple-200 hover:border-purple-300 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <div className="text-center">
              <div className="bg-purple-200 group-hover:bg-purple-300 rounded-lg p-3 w-fit mx-auto mb-4 transition-colors duration-300">
                <UserCheck className="text-purple-600" size={28} />
              </div>
              <p className="text-base font-semibold text-purple-900 mb-1">Assign Supervisors</p>
              <p className="text-xs text-purple-600">Academic guidance</p>
            </div>
          </button>
          
          <button className="group p-6 bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-xl border border-green-200 hover:border-green-300 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <div className="text-center">
              <div className="bg-green-200 group-hover:bg-green-300 rounded-lg p-3 w-fit mx-auto mb-4 transition-colors duration-300">
                <TrendingUp className="text-green-600" size={28} />
              </div>
              <p className="text-base font-semibold text-green-900 mb-1">View Progress</p>
              <p className="text-xs text-green-600">Track performance</p>
            </div>
          </button>
          
          <button className="group p-6 bg-gradient-to-br from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 rounded-xl border border-orange-200 hover:border-orange-300 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <div className="text-center">
              <div className="bg-orange-200 group-hover:bg-orange-300 rounded-lg p-3 w-fit mx-auto mb-4 transition-colors duration-300">
                <Clock className="text-orange-600" size={28} />
              </div>
              <p className="text-base font-semibold text-orange-900 mb-1">Activity Log</p>
              <p className="text-xs text-orange-600">Recent updates</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
