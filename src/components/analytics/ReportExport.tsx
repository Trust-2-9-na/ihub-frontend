import React, { useState } from 'react';

import { Buttons } from '../buttons/index';
interface ReportFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  cohortFilter: string;
  mentorFilter: string;
  reportType: 'overview' | 'cohorts' | 'students' | 'projects' | 'mentors';
}

interface ReportExportProps {
  filters: ReportFilters;
  onExport: (format: 'pdf' | 'excel' | 'csv') => void;
}

export default function ReportExport({ filters, onExport }: ReportExportProps) {
  const [isOpen, setIsOpen] = useState(false);

  const exportOptions = [
    {
      format: 'pdf' as const,
      label: 'PDF Report',
      description: 'Formatted report with charts and graphs',
      icon: (
        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      format: 'excel' as const,
      label: 'Excel Spreadsheet',
      description: 'Data in spreadsheet format for analysis',
      icon: (
        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      format: 'csv' as const,
      label: 'CSV Data',
      description: 'Raw data in CSV format',
      icon: (
        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    }
  ];

  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    onExport(format);
    setIsOpen(false);
  };

  const getReportTitle = () => {
    const typeLabels = {
      overview: 'Overview',
      cohorts: 'Cohort Analytics',
      students: 'Student Analytics',
      projects: 'Project Analytics',
      mentors: 'Mentor Analytics'
    };
    return typeLabels[filters.reportType] || 'Report';
  };

  return (
    <div className="relative">
      <Buttons 
        onClick={() => setIsOpen(!isOpen)}
        variant="contained"
        color="primary"
        size="medium"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Export Report
        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </Buttons>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          ></div>
          
          {/* Dropdown */}
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-20">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Export {getReportTitle()}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Choose the format for your report export
              </p>
              
              <div className="space-y-2">
                {exportOptions.map((option) => (
                  <Buttons 
                    key={option.format}
                    onClick={() => handleExport(option.format)}
                    variant="text"
                    color="default"
                    size="medium"
                    fullWidth
                    className="justify-start"
                  >
                    <div className="flex-shrink-0 mr-3">
                      {option.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                        {option.label}
                      </div>
                      <div className="text-xs text-gray-500">
                        {option.description}
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <svg className="w-4 h-4 text-gray-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Buttons>
                ))}
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-200">
                <div className="text-xs text-gray-500">
                  <div className="font-medium mb-1">Export includes:</div>
                  <ul className="space-y-1">
                    <li>• Current filter settings</li>
                    <li>• All visible data and charts</li>
                    <li>• Generated on {new Date().toLocaleDateString()}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
