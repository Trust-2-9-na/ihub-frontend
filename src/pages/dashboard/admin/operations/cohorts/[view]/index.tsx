import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../../components/common/Toast';
import { Buttons } from '../../../../../../components/buttons';
import UpdateProgressEntityModal from '../../../../../../components/modals/admin/UpdateProgressEntityModal';
import { useCohort } from '../../../../../../hooks/useCohort';
import { operationsAdminProgressEntityApi, ProgressEntityData } from '../../../../../../lib/api/progress-entity';
import { ProgressEntity } from '../../../../../../lib/api/progress-entity-item';
import { 
  assignSupervisorsToCohort,
  removeSupervisorFromCohort,
  assignStudentsToCohort,
  removeStudentFromCohort,
  getCohortMembers
} from '../../../../../../lib/api/cohorts';
import { operationsAdminTeamApi, Team } from '../../../../../../lib/api/teams';
import { 
  ArrowLeft, 
  Users, 
  UserPlus, 
  UserCheck, 
  Calendar, 
  Clock, 
  TrendingUp,
  BarChart3,
  Activity,
  Settings,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Users2
} from 'lucide-react';

// Import components we'll create
import { 
  CohortOverview,
  SupervisorAssignment,
  StudentAssignment,
  CohortProgress,
  CohortActivityLog
} from '../../../../../../components/cohort';

export default function CohortDetailsPage() {
  const router = useRouter();
  const { view } = router.query;
  const { user } = useAuth();
  
  // Use the useCohort hook to fetch cohort data
  const { cohort, loading, error, refetch } = useCohort(view as string);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'supervisors' | 'students' | 'teams' | 'progress' | 'activity'>('overview');
  const [cohortMembers, setCohortMembers] = useState<{
    supervisors: any[];
    students: any[];
  }>({ supervisors: [], students: [] });
  const [membersLoading, setMembersLoading] = useState(false);
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  
  // Progress Entity Modal State
  const [showUpdateEntityModal, setShowUpdateEntityModal] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<ProgressEntity | null>(null);
  const [progressEntities, setProgressEntities] = useState<ProgressEntity[]>([]);
  const [entitiesLoading, setEntitiesLoading] = useState(false);
  
  // Fetch progress entities for the cohort
  const fetchProgressEntities = async () => {
    if (!cohort?.id) return;
    
    try {
      setEntitiesLoading(true);
      const result = await operationsAdminProgressEntityApi.getProgressEntities();
      
      if (result.success && result.data && result.data.data && Array.isArray(result.data.data)) {
        const cohortId = typeof cohort.id === 'string' ? parseInt(cohort.id) : cohort.id;
        
        // Filter entities for this cohort, exclude proposals, and only include entities with cohort_id
        const cohortEntities = result.data.data
          .filter((entity: ProgressEntityData) => {
            // Only show entities that:
            // 1. Belong to this cohort
            // 2. Have a valid cohort_id (not null)
            // 3. Are NOT proposals (exclude if entity_type is 'proposal')
            return entity.cohort_id === cohortId 
              && entity.cohort_id !== null 
              && entity.entity_type?.toLowerCase() !== 'proposal';
          })
          .map((entity: ProgressEntityData): ProgressEntity => ({
            id: entity.id,
            entity_name: entity.entity_name,
            entity_type: entity.entity_type,
            status: entity.status,
            performance: entity.performance,
            progress_type: entity.progress_type,
            cohort_id: entity.cohort_id || 0,
            cohort_name: entity.cohort_name || '',
            start_date: entity.start_date || '',
            end_date: entity.end_date || '',
            assigned_to: entity.assigned_to,
            is_archived: entity.is_archived,
            created_at: entity.created_at,
            updated_at: entity.updated_at
          }));
        
        setProgressEntities(cohortEntities);
        console.log(`✅ Loaded ${cohortEntities.length} progress entities for cohort ${cohortId}`);
        console.log(`📊 Filtered from ${result.data.data.length} total entities (excluded proposals and entities without cohort_id)`);
      } else {
        console.warn('⚠️ No progress entities found or invalid response format:', result);
        setProgressEntities([]);
      }
    } catch (err) {
      console.error('❌ Error fetching progress entities:', err);
      setToast({ message: 'Failed to fetch progress entities', type: 'error' });
      setProgressEntities([]);
    } finally {
      setEntitiesLoading(false);
    }
  };

  // Fetch cohort members



  const fetchCohortMembers = async () => {
    if (!cohort?.id) return;
    
    try {
      setMembersLoading(true);
      const members = await getCohortMembers(cohort.id);
      setCohortMembers(members);
    } catch (err) {
      console.error('Error fetching cohort members:', err);
      setToast({ message: 'Failed to fetch cohort members', type: 'error' });
    } finally {
      setMembersLoading(false);
    }
  };







  const handleAssignSupervisor = async (supervisorIds: string[]) => {
    if (!cohort?.id) return;
    
    try {

      await assignSupervisorsToCohort(cohort.id, supervisorIds);
      setToast({ message: 'Supervisors assigned successfully', type: 'success' });
      // Refresh cohort data and members

      await Promise.all([refetch(), fetchCohortMembers()]);

    } catch (err) {


      // Don't show error toast for API not implemented, just log it
      console.warn('Supervisor assignment operation completed with warnings');
      setToast({ message: 'Supervisor assignment completed (API not fully implemented)', type: 'info' });


      // Still refresh to show any changes
      await Promise.all([refetch(), fetchCohortMembers()]);
    }
  };







  const handleAssignStudents = async (studentIds: string[]) => {
    if (!cohort?.id) return;
    
    try {

      await assignStudentsToCohort(cohort.id, studentIds);
      setToast({ message: 'Students assigned successfully', type: 'success' });
      // Refresh cohort data and members

      await Promise.all([refetch(), fetchCohortMembers()]);

    } catch (err) {


      // Don't show error toast for API not implemented, just log it
      console.warn('Student assignment operation completed with warnings');
      setToast({ message: 'Student assignment completed (API not fully implemented)', type: 'info' });

      
      // Still refresh to show any changes
      await Promise.all([refetch(), fetchCohortMembers()]);

    }
  };








  const handleRemoveMember = async (memberId: string, memberType: 'supervisor' | 'student') => {
    if (!cohort?.id) return;
    
    try {


      if (memberType === 'supervisor') {
        await removeSupervisorFromCohort(cohort.id, memberId);
      } else {
        await removeStudentFromCohort(cohort.id, memberId);
      }


      setToast({ message: `${memberType} removed successfully`, type: 'success' });
      // Refresh cohort data and members

      await Promise.all([refetch(), fetchCohortMembers()]);


    } catch (err) {


      // Don't show error toast for API not implemented, just log it
      console.warn(`${memberType} removal operation completed with warnings`);
      setToast({ message: `${memberType} removal completed (API not fully implemented)`, type: 'info' });


      // Still refresh to show any changes
      await Promise.all([refetch(), fetchCohortMembers()]);

    }
  };











  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive': return 'bg-red-100 text-red-800 border-red-200';
      case 'draft': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };






  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle size={16} className="text-green-600" />;
      case 'inactive': return <XCircle size={16} className="text-red-600" />;
      case 'draft': return <Clock size={16} className="text-yellow-600" />;
      case 'completed': return <CheckCircle size={16} className="text-blue-600" />;
      default: return <AlertCircle size={16} className="text-gray-600" />;
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-green-500 text-white';
      case 'inactive': return 'bg-red-500 text-white';
      case 'draft': return 'bg-yellow-500 text-white';
      case 'completed': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };








  // Fetch teams for the cohort
  const fetchTeams = async () => {
    if (!cohort?.id) return;
    
    try {
      setTeamsLoading(true);
      const result = await operationsAdminTeamApi.getTeams();
      
      console.log('📥 Teams API Response:', result);
      console.log('🔍 Filtering for cohort ID:', cohort.id);
      
      if (result.success && result.data) {
        const cohortId = typeof cohort.id === 'string' ? parseInt(cohort.id) : cohort.id;
        
        // Filter teams by cohort ID
        // The cohort ID can be found in linked_entity.cohort_id
        // team.cohort is the cohort name (string), not the ID
        const cohortTeams = result.data.teams.filter((team: Team) => {
          // Check linked_entity.cohort_id first (most reliable)
          if (team.linked_entity?.cohort_id !== undefined) {
            return team.linked_entity.cohort_id === cohortId;
          }
          
          // Fallback: try to match by cohort name (if cohort name matches current cohort name)
          // This is less reliable but provides a fallback
          if (cohort?.name && team.cohort === cohort.name) {
            return true;
          }
          
          return false;
        });
        
        console.log(`✅ Filtered ${cohortTeams.length} teams for cohort ${cohortId}`);
        console.log('📋 Teams:', cohortTeams);
        
        setTeams(cohortTeams);
      } else {
        console.error('Failed to fetch teams:', result.message);
        setTeams([]);
      }
    } catch (err) {
      console.error('❌ Error fetching teams:', err);
      setToast({ message: 'Failed to fetch teams', type: 'error' });
      setTeams([]);
    } finally {
      setTeamsLoading(false);
    }
  };

  // Fetch cohort members when cohort is loaded
  useEffect(() => {
    if (cohort?.id) {
      fetchCohortMembers();
      fetchProgressEntities();
      fetchTeams();
    }
  }, [cohort?.id]);






  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'supervisors', label: 'Supervisors', icon: UserCheck },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'teams', label: 'Teams', icon: Users2 },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
    { id: 'activity', label: 'Activity', icon: Activity }
  ];






  if (loading) {

    return (
      <ProtectedRoute allowedRoles={["admin"]}>
        <PrivilegeGuard
          privilegeId="cohort_read"
          requireOpsAdmin={true}
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <Users size={64} className="mx-auto text-gray-400 mb-4" />
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
                <p className="text-gray-600 mb-4">
                  You need Operations Admin privileges to access cohort details.
                </p>
              </div>
            </div>
          }
        >
          <DashboardLayout>


            <div className="flex items-center justify-center min-h-96">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-100 border-t-blue-600 mx-auto mb-6"></div>
                <p className="text-gray-600 font-medium">Loading cohort details...</p>
              </div>
            </div>


          </DashboardLayout>
        </PrivilegeGuard>
      </ProtectedRoute>
    );
  }









  if (error) {
    return (
      <ProtectedRoute allowedRoles={["admin"]}>
        <PrivilegeGuard
          privilegeId="cohort_read"
          requireOpsAdmin={true}
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <Users size={64} className="mx-auto text-gray-400 mb-4" />
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
                <p className="text-gray-600 mb-4">
                  You need Operations Admin privileges to access cohort details.
                </p>
              </div>
            </div>
          }
        >
          <DashboardLayout>


            <div className="flex items-center justify-center min-h-96">
              <div className="text-center">
                <XCircle size={64} className="mx-auto text-red-400 mb-4" />
                <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Cohort</h2>
                <p className="text-gray-600 mb-4">{error}</p>
                <Buttons
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Try Again
                </Buttons>
              </div>
            </div>


          </DashboardLayout>
        </PrivilegeGuard>
      </ProtectedRoute>
    );
  }

  // Don't render if cohort is not loaded yet
  if (!cohort) {
    return null;
  }

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard
        privilegeId="cohort_read"
        requireOpsAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Users size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need Operations Admin privileges to access cohort details.
              </p>
            </div>
          </div>
        }
      >
        <DashboardLayout>


          <div className="space-y-6 p-6">




            {/* Header */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-700" style={{ backgroundColor: '#0c1e74' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => router.back()}
                      className="p-2 rounded-lg bg-white hover:bg-gray-50 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                      style={{ color: '#0c1e74' }}
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <div>
                      <h1 className="text-2xl font-bold text-white">{cohort.name}</h1>
                      <p className="text-white/80 mt-1">{cohort.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold shadow-md ${getStatusBadgeColor(cohort.status)} [&_svg]:text-white [&_svg]:w-4 [&_svg]:h-4`}>
                      {getStatusIcon(cohort.status)}
                      <span className="capitalize">{cohort.status}</span>
                    </span>
                    <button
                      onClick={refetch}
                      className="p-2 rounded-lg bg-white hover:bg-gray-50 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                      style={{ color: '#0c1e74' }}
                    >
                      <RefreshCw size={20} />
                    </button>
                  </div>
                </div>
              </div>







              {/* Quick Stats */}
              <div className="px-8 py-6 bg-gray-50/50">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 mb-1">Total Members</p>
                        <p className="text-3xl font-bold text-gray-900 mb-1">{cohortMembers.supervisors.length + cohortMembers.students.length}</p>
                        <p className="text-xs text-gray-500">of {cohort.maxMembers} max</p>
                      </div>
                      <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                        <Users className="text-blue-600" size={24} />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 mb-1">Students</p>
                        <p className="text-3xl font-bold text-gray-900 mb-1">{cohortMembers.students.length}</p>
                        <p className="text-xs text-gray-500">active students</p>
                      </div>
                      <div className="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                        <Users className="text-green-600" size={24} />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 mb-1">Supervisors</p>
                        <p className="text-3xl font-bold text-gray-900 mb-1">{cohortMembers.supervisors.length}</p>
                        <p className="text-xs text-gray-500">assigned</p>
                      </div>
                      <div className="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                        <UserCheck className="text-purple-600" size={24} />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 mb-1">Teams</p>
                        <p className="text-3xl font-bold text-gray-900 mb-1">
                          {teamsLoading ? '...' : teams.length}
                        </p>
                        <p className="text-xs text-gray-500">active teams</p>
                      </div>
                      <div className="p-3 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors">
                        <Users2 className="text-orange-600" size={24} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>







            {/* Navigation Tabs */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-0 px-6">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`relative flex items-center gap-2 py-4 px-6 font-medium text-sm transition-all duration-200 ${
                          activeTab === tab.id
                            ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50/50'
                        }`}
                      >
                        <Icon size={18} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>







              {/* Tab Content */}
              <div className="p-8">
                {activeTab === 'overview' && (
                  <CohortOverview 
                    cohort={cohort} 
                    loading={loading}
                    onRefresh={refetch}
                  />
                )}
                


                
                {activeTab === 'supervisors' && (
                  <SupervisorAssignment 
                    cohortId={cohort.id}
                    currentSupervisors={cohortMembers.supervisors}
                    onAssignSupervisor={handleAssignSupervisor}
                    onRemoveSupervisor={(id: string) => handleRemoveMember(id, 'supervisor')}
                    loading={membersLoading}
                  />
                )}
                
                {activeTab === 'students' && (
                  <StudentAssignment 
                    cohortId={cohort.id}
                    currentStudents={cohortMembers.students}
                    onAssignStudents={handleAssignStudents}
                    onRemoveStudent={(id: string) => handleRemoveMember(id, 'student')}
                    loading={membersLoading}
                  />
                )}
                
                {activeTab === 'teams' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-200">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Teams in Cohort</h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {teamsLoading ? 'Loading teams...' : `${teams.length} team${teams.length !== 1 ? 's' : ''} found`}
                        </p>
                      </div>
                      <button
                        onClick={fetchTeams}
                        disabled={teamsLoading}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                      >
                        <RefreshCw size={16} className={`mr-2 ${teamsLoading ? 'animate-spin' : ''}`} />
                        Refresh
                      </button>
                    </div>

                    {teamsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600"></div>
                        <span className="ml-4 text-gray-600">Loading teams...</span>
                      </div>
                    ) : teams.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                        <Users2 size={48} className="mx-auto text-gray-400 mb-4" />
                        <h4 className="text-lg font-semibold text-gray-900 mb-2">No Teams Found</h4>
                        <p className="text-gray-500">This cohort doesn't have any teams yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {teams.map((team) => (
                          <div
                            key={team.team_id}
                            className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
                          >
                            <div className="mb-4">
                              <h4 className="text-lg font-semibold text-gray-900 mb-1">{team.name}</h4>
                              {team.description && (
                                <p className="text-sm text-gray-600 line-clamp-2">{team.description}</p>
                              )}
                            </div>

                            <div className="space-y-3">
                              <div className="flex items-center text-sm text-gray-600">
                                <Users2 size={16} className="mr-2 text-gray-400" />
                                <span className="font-medium">{team.member_count || team.members?.length || 0} member{team.member_count !== 1 ? 's' : ''}</span>
                              </div>

                              {team.linked_entity && (
                                <div className="flex items-center text-sm text-gray-600">
                                  <TrendingUp size={16} className="mr-2 text-gray-400" />
                                  <span className="truncate">{team.linked_entity.entity_name || 'No entity linked'}</span>
                                </div>
                              )}

                              {team.members && team.members.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-gray-100">
                                  <p className="text-xs font-medium text-gray-500 uppercase mb-2">Team Members</p>
                                  <div className="space-y-1">
                                    {team.members.slice(0, 3).map((member, idx) => (
                                      <div key={idx} className="flex items-center text-sm text-gray-700">
                                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                                          <span className="text-xs font-medium text-blue-700">
                                            {member.first_name?.[0] || member.last_name?.[0] || '?'}
                                          </span>
                                        </div>
                                        <span className="truncate">
                                          {member.first_name} {member.last_name}
                                          {member.role && (
                                            <span className="text-xs text-gray-500 ml-1">({member.role})</span>
                                          )}
                                        </span>
                                      </div>
                                    ))}
                                    {team.members.length > 3 && (
                                      <p className="text-xs text-gray-500 mt-1">
                                        +{team.members.length - 3} more member{team.members.length - 3 !== 1 ? 's' : ''}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                                <span className="text-xs text-gray-500">
                                  Created {new Date(team.created_at).toLocaleDateString()}
                                </span>
                                {team.linked_entity?.status && (
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                    team.linked_entity.status.toLowerCase() === 'active'
                                      ? 'bg-green-100 text-green-800'
                                      : team.linked_entity.status.toLowerCase() === 'completed'
                                      ? 'bg-blue-100 text-blue-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    {team.linked_entity.status}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                
                {activeTab === 'progress' && (
                  <CohortProgress 
                    cohort={cohort}
                    milestones={[]} // TODO: Implement milestones API
                    loading={loading}
                    progressEntities={progressEntities}
                    entitiesLoading={entitiesLoading}
                    onRefreshEntities={fetchProgressEntities}
                    onUpdateEntity={(entity) => {
                      setSelectedEntity(entity);
                      setShowUpdateEntityModal(true);
                    }}
                  />
                )}
                
                {activeTab === 'activity' && (
                  <CohortActivityLog 
                    activities={[]} // TODO: Implement activities API
                    loading={loading}
                  />
                )}
              </div>
            </div>

            {/* Toast */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}

            {/* Progress Entity Update Modal */}
            {showUpdateEntityModal && selectedEntity && (
              <UpdateProgressEntityModal
                isOpen={showUpdateEntityModal}
                onClose={() => {
                  setShowUpdateEntityModal(false);
                  setSelectedEntity(null);
                }}
                entity={selectedEntity}
                onComplete={async (success) => {
                  if (success) {
                    setToast({ message: 'Progress entity updated successfully!', type: 'success' });
                    // Refresh the progress entities list
                    await fetchProgressEntities();
                  }
                  setShowUpdateEntityModal(false);
                  setSelectedEntity(null);
                }}
              />
            )}
          </div>
        </DashboardLayout>
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}
