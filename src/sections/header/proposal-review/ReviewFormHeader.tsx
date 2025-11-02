import React from 'react';
import { Download, RefreshCw, FileText, Settings, Users, CheckCircle } from 'lucide-react';

import { Buttons } from '../../../components/buttons/index';
interface ReviewFormHeaderProps {
  onExportData: () => void;
  onRefreshData: () => void;
  onToggleMode: () => void;
  reviewMode: 'simple' | 'advanced';
}

export default function ReviewFormHeader({ 
  onExportData, 
  onRefreshData, 
  onToggleMode, 
  reviewMode 
}: ReviewFormHeaderProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl p-8 shadow-2xl border border-blue-100">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200/20 to-indigo-200/20 rounded-full -translate-y-16 translate-x-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-200/20 to-pink-200/20 rounded-full translate-y-12 -translate-x-12"></div>
      
      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div className="mb-6 lg:mb-0">
          <div className="flex items-center space-x-4">

            {/* Icon */}
            <div className="relative">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
                <FileText className="w-14 h-14 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white"></div>
            </div>

            {/* Title */}
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                Review & Feedback
              </h1>
              <p className="mt-0 text-lg text-gray-600 font-medium">
                Evaluate student proposals and provide comprehensive feedback
              </p>
              <div className="mt-0 flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>System Active</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>Real-time Updates</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>{reviewMode === 'simple' ? 'Simple Mode' : 'Advanced Mode'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Mode Toggle */}
          <Buttons onClick={onToggleMode}
            className="group inline-flex items-center justify-center px-6 py-3 border-2 border-gray-200 rounded-xl shadow-lg text-sm font-semibold text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-white hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-blue-500/20 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1"
          >
            <Settings className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
            {reviewMode === 'simple' ? 'Switch to Advanced' : 'Switch to Simple'}
          </Buttons>

          {/* Export Button */}
          <Buttons onClick={onExportData}
            className="group inline-flex items-center justify-center px-6 py-3 border-2 border-gray-200 rounded-xl shadow-lg text-sm font-semibold text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-white hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-blue-500/20 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1"
          >
            <Download className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
            Export Data
          </Buttons>
          
          {/* Refresh Button */}
          <Buttons onClick={onRefreshData}
            className="group inline-flex items-center justify-center px-8 py-3 border-2 border-transparent rounded-xl shadow-xl text-sm font-bold text-white bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-4 focus:ring-green-500/30 transition-all duration-300 hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105"
          >
            <div className="mr-3 p-1 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors duration-300">
              <RefreshCw className="h-5 w-5" />
            </div>
            Refresh Data
            <div className="ml-2 w-2 h-2 bg-white/60 rounded-full group-hover:bg-white/80 transition-colors duration-300"></div>
          </Buttons>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Review Mode */}
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Review Mode</p>
              <p className="text-lg font-bold text-gray-900 capitalize">{reviewMode}</p>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-lg">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Status</p>
              <p className="text-lg font-bold text-gray-900">Ready to Review</p>
            </div>
          </div>
        </div>

        {/* Role */}
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow-lg">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Role</p>
              <p className="text-lg font-bold text-gray-900">Supervisor</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
