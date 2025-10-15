import React from 'react';
import { CheckCircle, XCircle, Clock, Eye, Edit, Trash2, Ban, Play, X } from 'lucide-react';
import { Buttons } from '../../components/buttons/index';

interface SubmissionWindow {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  deadline: string;
  status: 'active' | 'inactive' | 'upcoming' | 'expired';
  cohortId: string;
  cohortName?: string;
  maxSubmissions?: number;
  currentSubmissions?: number;
  requirements?: string[];
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

interface SubmissionWindowsTableProps {
  windows: SubmissionWindow[];
  loading: boolean;
  selectedWindows: string[];
  onViewDetails: (window: SubmissionWindow) => void;
  onEditWindow: (window: SubmissionWindow) => void;
  onDeleteWindow: (id: string) => void;
  onArchiveWindow: (id: string) => void;
  onToggleStatus: (id: string, currentStatus: SubmissionWindow['status']) => void;
  onSelectWindow: (windowId: string, isSelected: boolean) => void;
  onSelectAll: (isSelected: boolean) => void;
}

export default function SubmissionWindowsTable({
  windows,
  loading,
  selectedWindows,
  onViewDetails,
  onEditWindow,
  onDeleteWindow,
  onArchiveWindow,
  onToggleStatus,
  onSelectWindow,
  onSelectAll
}: SubmissionWindowsTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'upcoming': return 'bg-yellow-100 text-yellow-800';
      case 'expired': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle size={14} className="text-emerald-600" />;
      case 'inactive': return <XCircle size={14} className="text-red-600" />;
      case 'upcoming': return <Clock size={14} className="text-amber-600" />;
      case 'expired': return <CheckCircle size={14} className="text-blue-600" />;
      default: return <Clock size={14} className="text-gray-600" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <h3 className="text-xl font-bold text-gray-900 flex items-center">
          <Clock className="mr-3 text-blue-600" size={24} />
          All Submission Windows
        </h3>
        <p className="text-sm text-gray-600 mt-1">Manage and monitor submission windows across all cohorts</p>
      </div>
      
      <div className="p-8">
        {loading ? (
          <div className="text-center py-16">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-100 border-t-blue-600 mx-auto mb-6"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Clock className="text-blue-600" size={24} />
              </div>
            </div>
            <p className="text-gray-600 font-medium">Loading submission windows...</p>
            <p className="text-sm text-gray-500 mt-1">Please wait while we fetch the latest data</p>
          </div>
        ) : windows.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="text-gray-400" size={32} />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No submission windows found</h4>
            <p className="text-gray-500 max-w-md mx-auto">
              No submission windows match your current criteria. Try adjusting your filters or create a new submission window.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-slate-50 via-blue-50 to-slate-50 border-b-2 border-blue-100">
                <tr>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="form-checkbox h-5 w-5 text-blue-600 rounded border-gray-400 focus:ring-blue-500 focus:ring-2 transition duration-200 ease-in-out"
                        checked={selectedWindows.length === windows.length && windows.length > 0}
                        onChange={(e) => onSelectAll(e.target.checked)}
                      />
                      <span className="ml-2 text-xs font-semibold text-slate-600 uppercase tracking-wider">Select</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center space-x-2">
                      <Edit className="text-blue-600" size={16} />
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Title</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center space-x-2">
                      <Clock className="text-blue-600" size={16} />
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Timeline</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="text-blue-600" size={16} />
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Status</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Actions</span>
                      <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {windows.map((window, index) => (
                  <tr 
                    key={window.id} 
                    className={`hover:bg-gray-50 transition-colors duration-200 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                    }`}
                  >
                    <td className="px-6 py-5 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="form-checkbox h-5 w-5 text-blue-600 rounded border-gray-400 focus:ring-blue-500 focus:ring-2 transition duration-200 ease-in-out"
                        checked={selectedWindows.includes(window.id)}
                        onChange={(e) => onSelectWindow(window.id, e.target.checked)}
                      />
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <div className="text-sm font-semibold text-gray-900 mb-1">{window.title}</div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-medium">{window.startDate}</div>
                      <div className="text-xs text-gray-500">to {window.deadline}</div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                        window.status === 'active' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                        window.status === 'inactive' ? 'bg-red-100 text-red-800 border border-red-200' :
                        window.status === 'upcoming' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {getStatusIcon(window.status)}
                        <span className="ml-1.5 capitalize font-medium">{window.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-right">
                      <div className="flex justify-end space-x-1">
                        <Buttons 
                          onClick={() => onViewDetails(window)} 
                          className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all duration-200 group"
                          title="View Details"
                        >
                          <Eye size={18} className="group-hover:scale-110 transition-transform duration-200" />
                        </Buttons>
                        <Buttons 
                          onClick={() => onEditWindow(window)} 
                          className="p-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-all duration-200 group"
                          title="Edit Window"
                        >
                          <Edit size={18} className="group-hover:scale-110 transition-transform duration-200" />
                        </Buttons>
                        <Buttons 
                          onClick={() => {
                            if (confirm(`Are you sure you want to archive "${window.title}"?`)) {
                              onArchiveWindow(window.id);
                            }
                          }} 
                          className="p-2 text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-all duration-200 group"
                          title="Archive Window"
                        >
                          <X size={18} className="group-hover:scale-110 transition-transform duration-200" />
                        </Buttons>
                        <Buttons 
                          onClick={() => {
                            if (confirm(`Are you sure you want to permanently delete "${window.title}"?`)) {
                              onDeleteWindow(window.id);
                            }
                          }} 
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200 group"
                          title="Permanently Delete Window"
                        >
                          <Trash2 size={18} className="group-hover:scale-110 transition-transform duration-200" />
                        </Buttons>
                        <Buttons 
                          onClick={() => onToggleStatus(window.id, window.status)} 
                          className={`p-2 rounded-lg transition-all duration-200 group ${
                            window.status === 'active' 
                              ? 'text-orange-600 hover:text-orange-700 hover:bg-orange-50' 
                              : 'text-green-600 hover:text-green-700 hover:bg-green-50'
                          }`}
                          title={window.status === 'active' ? 'Deactivate' : 'Activate'}
                        >
                          {window.status === 'active' ? 
                            <Ban size={18} className="group-hover:scale-110 transition-transform duration-200" /> : 
                            <Play size={18} className="group-hover:scale-110 transition-transform duration-200" />
                          }
                        </Buttons>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
