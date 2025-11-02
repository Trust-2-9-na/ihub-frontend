"use client";
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../components/guards/ProfileCompletionGuard';
import { mentorWeeklyReportApi } from '../../../../lib/api/reports';
import { mentorProgressItemApi } from '../../../../lib/api/progress-entity-item';
import { mentorTeamApi } from '../../../../lib/api/teams';
import { 
  FileText, 
  ClipboardList, 
  Users, 
  RefreshCw, 
  Filter, 
  Download, 
  Eye,
  BarChart3,
  TrendingUp,
  Calendar,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import { Buttons } from '../../../../components/buttons/index';

export default function MentorManagementPage() {
  const [activeTab, setActiveTab] = useState<'teamReports' | 'individualTasks' | 'teamTasks' | 'teamManagement'>('teamReports');
  
  // Team Reports state
  const [teamReports, setTeamReports] = useState<any[]>([]);
  const [teamReportsLoading, setTeamReportsLoading] = useState(false);
  
  // Individual Tasks state
  const [individualTasks, setIndividualTasks] = useState<any[]>([]);
  const [individualTasksLoading, setIndividualTasksLoading] = useState(false);
  
  // Team Tasks state
  const [teamTasks, setTeamTasks] = useState<any[]>([]);
  const [teamTasksLoading, setTeamTasksLoading] = useState(false);
  
  // Team Management state
  const [teams, setTeams] = useState<any[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Fetch team reports
  const fetchTeamReports = async () => {
    try {
      setTeamReportsLoading(true);
      setError(null);
      
      const result = await mentorWeeklyReportApi.getTeamReports();
      
      if (result.success && result.data) {
        setTeamReports(result.data);
        console.log('✅ Team reports loaded:', result.data.length);
      } else {
        setError(result.message || 'Failed to load team reports');
        setTeamReports([]);
      }
    } catch (err: any) {
      console.error('❌ Error fetching team reports:', err);
      setError(err.message || 'Failed to fetch team reports');
      setTeamReports([]);
    } finally {
      setTeamReportsLoading(false);
    }
  };

  // Fetch individual tasks (student progress items)
  const fetchIndividualTasks = async () => {
    try {
      setIndividualTasksLoading(true);
      setError(null);
      
      const result = await mentorProgressItemApi.getProgressItems();
      
      if (result.success && result.data) {
        // Filter to only show individual tasks (no team_ref_id)
        const individualOnly = result.data.filter((task: any) => {
          const teamRefId = task.team_ref_id || task.teamRefId;
          return !teamRefId || teamRefId === 0 || teamRefId === null || teamRefId === undefined;
        });
        
        setIndividualTasks(individualOnly);
        console.log('✅ Individual tasks loaded:', individualOnly.length);
      } else {
        setError(result.message || 'Failed to load individual tasks');
        setIndividualTasks([]);
      }
    } catch (err: any) {
      console.error('❌ Error fetching individual tasks:', err);
      setError(err.message || 'Failed to fetch individual tasks');
      setIndividualTasks([]);
    } finally {
      setIndividualTasksLoading(false);
    }
  };

  // Fetch team tasks
  const fetchTeamTasks = async () => {
    try {
      setTeamTasksLoading(true);
      setError(null);
      
      const result = await mentorProgressItemApi.getTeamProgressItems();
      
      if (result.success && result.data) {
        setTeamTasks(result.data);
        console.log('✅ Team tasks loaded:', result.data.length);
      } else {
        setError(result.message || 'Failed to load team tasks');
        setTeamTasks([]);
      }
    } catch (err: any) {
      console.error('❌ Error fetching team tasks:', err);
      setError(err.message || 'Failed to fetch team tasks');
      setTeamTasks([]);
    } finally {
      setTeamTasksLoading(false);
    }
  };

  // Fetch teams
  const fetchTeams = async () => {
    try {
      setTeamsLoading(true);
      setError(null);
      
      const result = await mentorTeamApi.getTeams();
      
      if (result.success && result.data) {
        setTeams(result.data);
        console.log('✅ Teams loaded:', result.data.length);
      } else {
        setError(result.message || 'Failed to load teams');
        setTeams([]);
      }
    } catch (err: any) {
      console.error('❌ Error fetching teams:', err);
      setError(err.message || 'Failed to fetch teams');
      setTeams([]);
    } finally {
      setTeamsLoading(false);
    }
  };

  // Load data when tab changes
  useEffect(() => {
    switch (activeTab) {
      case 'teamReports':
        fetchTeamReports();
        break;
      case 'individualTasks':
        fetchIndividualTasks();
        break;
      case 'teamTasks':
        fetchTeamTasks();
        break;
      case 'teamManagement':
        fetchTeams();
        break;
    }
  }, [activeTab]);

  const tabs = [
    { id: 'teamReports' as const, label: 'Team Reports', icon: FileText },
    { id: 'individualTasks' as const, label: 'Individual Tasks', icon: ClipboardList },
    { id: 'teamTasks' as const, label: 'Team Tasks', icon: Users },
    { id: 'teamManagement' as const, label: 'Team Management', icon: BarChart3 },
  ];

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <ProtectedRoute allowedRoles={['mentor']}>
      <ProfileCompletionGuard>
        <DashboardLayout>
          <div className="space-y-6 p-6">
            {/* Page Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Management</h1>
                  <p className="text-gray-600 mt-1">Manage your assigned students' reports, tasks, and teams</p>
                </div>
              </div>
            </div>

            {/* Error Toast */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                  <span className="text-red-800 text-sm">{error}</span>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-600 hover:text-red-800"
                >
                  <span className="sr-only">Close</span>
                  ×
                </button>
              </div>
            )}

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px" aria-label="Tabs">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                          flex items-center px-6 py-4 text-sm font-medium border-b-2 transition-colors
                          ${isActive
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                          }
                        `}
                      >
                        <Icon className="w-5 h-5 mr-2" />
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {/* Team Reports Tab */}
                {activeTab === 'teamReports' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Team Reports</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchTeamReports} disabled={teamReportsLoading}>
                          <RefreshCw size={16} className={`mr-2 ${teamReportsLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
                        <Buttons variant="outlined">
                          <Download size={16} className="mr-2" />
                          Export
                        </Buttons>
                      </div>
                    </div>

                    {teamReportsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mr-3" />
                        <span className="text-gray-600">Loading team reports...</span>
                      </div>
                    ) : teamReports.length === 0 ? (
                      <div className="text-center py-12">
                        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h4 className="text-lg font-semibold text-gray-700 mb-2">No Team Reports Yet</h4>
                        <p className="text-sm text-gray-500">No team reports have been submitted by your assigned students.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Week</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted By</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted Date</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {teamReports.map((report: any) => (
                              <tr key={report.id || report.report_id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {report.week_number || report.week || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {report.team_name || report.team?.name || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {report.student_name || report.student?.name || report.submitted_by || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    report.status === 'approved' || report.status === 'submitted'
                                      ? 'bg-green-100 text-green-800'
                                      : report.status === 'pending'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    {report.status || 'pending'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatDate(report.submitted_at || report.created_at)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <Buttons variant="outlined" size="small" title="View Report">
                                    <Eye size={14} />
                                  </Buttons>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Individual Tasks Tab */}
                {activeTab === 'individualTasks' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Individual Tasks</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchIndividualTasks} disabled={individualTasksLoading}>
                          <RefreshCw size={16} className={`mr-2 ${individualTasksLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
                        <Buttons variant="outlined">
                          <Filter size={16} className="mr-2" />
                          Filter
                        </Buttons>
                      </div>
                    </div>

                    {individualTasksLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mr-3" />
                        <span className="text-gray-600">Loading individual tasks...</span>
                      </div>
                    ) : individualTasks.length === 0 ? (
                      <div className="text-center py-12">
                        <ClipboardList className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h4 className="text-lg font-semibold text-gray-700 mb-2">No Individual Tasks Yet</h4>
                        <p className="text-sm text-gray-500">No individual tasks have been submitted by your assigned students.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verification</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {individualTasks.map((task: any) => (
                              <tr key={task.id || task.item_id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                  {task.title || task.phase_name || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {task.student_name || task.student?.name || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    task.status === 'completed' || task.student_status === 'completed'
                                      ? 'bg-green-100 text-green-800'
                                      : task.status === 'in_progress' || task.student_status === 'in_progress'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    {task.status || task.student_status || 'pending'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {task.progress ? `${task.progress}%` : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {task.verified_status || task.verification_status || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <Buttons variant="outlined" size="small" title="View Task">
                                    <Eye size={14} />
                                  </Buttons>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Team Tasks Tab */}
                {activeTab === 'teamTasks' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Team Tasks</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchTeamTasks} disabled={teamTasksLoading}>
                          <RefreshCw size={16} className={`mr-2 ${teamTasksLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
                        <Buttons variant="outlined">
                          <Filter size={16} className="mr-2" />
                          Filter
                        </Buttons>
                      </div>
                    </div>

                    {teamTasksLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mr-3" />
                        <span className="text-gray-600">Loading team tasks...</span>
                      </div>
                    ) : teamTasks.length === 0 ? (
                      <div className="text-center py-12">
                        <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h4 className="text-lg font-semibold text-gray-700 mb-2">No Team Tasks Yet</h4>
                        <p className="text-sm text-gray-500">No team tasks have been submitted by your assigned teams.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verification</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {teamTasks.map((task: any) => (
                              <tr key={task.id || task.item_id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                  {task.title || task.phase_name || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {task.team_name || task.team?.name || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    task.status === 'completed'
                                      ? 'bg-green-100 text-green-800'
                                      : task.status === 'in_progress'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    {task.status || 'pending'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {task.progress ? `${task.progress}%` : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {task.verified_status || task.verification_status || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <Buttons variant="outlined" size="small" title="View Task">
                                    <Eye size={14} />
                                  </Buttons>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Team Management Tab */}
                {activeTab === 'teamManagement' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Team Management</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchTeams} disabled={teamsLoading}>
                          <RefreshCw size={16} className={`mr-2 ${teamsLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
                      </div>
                    </div>

                    {teamsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mr-3" />
                        <span className="text-gray-600">Loading teams...</span>
                      </div>
                    ) : teams.length === 0 ? (
                      <div className="text-center py-12">
                        <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h4 className="text-lg font-semibold text-gray-700 mb-2">No Teams Assigned</h4>
                        <p className="text-sm text-gray-500">You are not currently assigned to any teams.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {teams.map((team: any) => (
                          <div key={team.team_id || team.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="text-lg font-semibold text-gray-900">{team.name || 'Unnamed Team'}</h4>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                team.status === 'active'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {team.status || 'active'}
                              </span>
                            </div>
                            {team.description && (
                              <p className="text-sm text-gray-600 mb-4">{team.description}</p>
                            )}
                            <div className="space-y-2">
                              <div className="flex items-center text-sm text-gray-600">
                                <Users className="w-4 h-4 mr-2" />
                                <span>{team.member_count || team.members?.length || 0} members</span>
                              </div>
                              {team.cohort && (
                                <div className="flex items-center text-sm text-gray-600">
                                  <Calendar className="w-4 h-4 mr-2" />
                                  <span>{team.cohort}</span>
                                </div>
                              )}
                            </div>
                            <div className="mt-4 pt-4 border-t border-gray-200">
                              <Buttons variant="outlined" size="small" className="w-full">
                                <Eye size={14} className="mr-2" />
                                View Details
                              </Buttons>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}

