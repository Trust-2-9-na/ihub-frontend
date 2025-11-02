import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../../../components/guards/ProfileCompletionGuard';
import { fetchSupervisorCohortsByID, SupervisorCohortAPI } from '../../../../../../lib/api/cohorts';
import { supervisorTeamApi, Team } from '../../../../../../lib/api/teams';
import { supervisorProgressEntityApi } from '../../../../../../lib/api/progress-entity';
import { ProgressEntityData } from '../../../../../../lib/api/progress-entity';
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  RefreshCw,
  Users2,
  Crown,
  ArrowLeft,
  Calendar,
  UserCircle,
  GraduationCap,
  Briefcase,
  Mail
} from 'lucide-react';
import { Buttons } from '../../../../../../components/buttons/index';
import TeamCreationModal from '../../../../../../components/modals/supervisor/TeamCreationModal';
import UpdateTeamModal from '../../../../../../components/modals/supervisor/UpdateTeamModal';

interface ManageTeamsPageProps {}

export default function ManageTeamsPage({}: ManageTeamsPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const cohortId = id as string;

  // State management
  const [cohort, setCohort] = useState<SupervisorCohortAPI | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<any>({ supervisors: [], students: [], mentors: [] });
  const [progressEntities, setProgressEntities] = useState<ProgressEntityData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState<'teams' | 'members'>('teams');
  const [memberSearchTerm, setMemberSearchTerm] = useState('');
  const [memberCategory, setMemberCategory] = useState<'all' | 'supervisors' | 'mentors' | 'students'>('all');

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch cohort data
  const fetchCohortData = async () => {
    if (!cohortId) {
      setError('No cohort ID provided');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);

      const apiResponse = await fetchSupervisorCohortsByID(cohortId);
      
      // Handle different response structures
      let cohortData = null;
      
      if ((apiResponse as any)?.data?.cohorts?.[0]) {
        cohortData = (apiResponse as any)?.data?.cohorts?.[0];
      } else if ((apiResponse as any)?.data?.cohort) {
        cohortData = (apiResponse as any)?.data?.cohort;
      } else if ((apiResponse as any)?.cohort) {
        cohortData = (apiResponse as any)?.cohort;
      } else if ((apiResponse as any)?.data?.cohort_id) {
        cohortData = (apiResponse as any)?.data;
      } else if ((apiResponse as any)?.cohort_id) {
        cohortData = apiResponse;
      }
      
      if (!cohortData) {
        throw new Error(`Cohort ${cohortId} not found`);
      }
      
      setCohort(cohortData);
      
      // Extract members
      if (cohortData.students || cohortData.supervisors || cohortData.mentors) {
        const supervisors = (cohortData.supervisors || []).map((supervisor: any) => ({
          id: supervisor.user_id.toString(),
          name: supervisor.full_name || 'Unnamed Supervisor',
          email: supervisor.email || '',
          department: supervisor.department || 'General',
          specialization: supervisor.specialization || 'General',
          experience: supervisor.experience || 'Unknown',
          assignedAt: new Date().toISOString(),
          status: 'active'
        }));

        const mentors = (cohortData.mentors || []).map((mentor: any) => ({
          id: mentor.user_id.toString(),
          name: mentor.full_name || 'Unnamed Mentor',
          email: mentor.email || '',
          specialization: mentor.specialization || 'General',
          experience: mentor.experience || 'Unknown',
          assignedAt: new Date().toISOString(),
          status: 'active'
        }));

        const students = (cohortData.students || []).map((student: any) => ({
          id: student.user_id.toString(),
          name: student.full_name || 'Unnamed Student',
          email: student.email || '',
          studentId: `STU${student.user_id}`,
          program: student.program || 'General',
          yearOfStudy: student.year_of_study || 'Unknown',
          joinedAt: new Date().toISOString(),
          progress: Math.floor(Math.random() * 100),
          status: 'active'
        }));

        setMembers({ supervisors, mentors, students });
      } else {
        setMembers({ supervisors: [], mentors: [], students: [] });
      }

    } catch (err) {
      console.error('❌ Error in fetchCohortData:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch cohort data';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch teams
  const fetchTeams = async () => {
    if (!cohortId) return;
    
    try {
      const result = await supervisorTeamApi.getTeams();
      
      console.log('📥 Teams API Response:', result);
      console.log('🔍 Filtering for cohort ID:', cohortId);
      
      if (result.success && result.data) {
        const cohortIdNum = parseInt(cohortId);
        
        // Filter teams by cohort ID
        // The cohort ID can be found in linked_entity.cohort_id
        // team.cohort is the cohort name (string), not the ID
        const cohortTeams = result.data.teams.filter((team: Team) => {
          // Check linked_entity.cohort_id first (most reliable)
          if (team.linked_entity?.cohort_id !== undefined) {
            return team.linked_entity.cohort_id === cohortIdNum;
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
      setTeams([]);
    }
  };

  // Fetch progress entities
  const fetchProgressEntities = async () => {
    if (!cohortId) return;
    
    try {
      const cohortIdNum = typeof cohortId === 'string' ? parseInt(cohortId) : cohortId;
      
      const result = await supervisorProgressEntityApi.getProgressEntities({
        entity_type: 'cohort',
        cohort_id: cohortIdNum
      });
      
      if (result.success && result.data && result.data.data && Array.isArray(result.data.data)) {
        const cohortEntities = result.data.data
          .filter((entity: ProgressEntityData) => {
            return entity.cohort_id === cohortIdNum 
              && entity.cohort_id !== null 
              && entity.entity_type?.toLowerCase() !== 'proposal';
          });
        
        setProgressEntities(cohortEntities);
        console.log(`✅ Loaded ${cohortEntities.length} progress entities for cohort ${cohortIdNum}`);
      } else {
        setProgressEntities([]);
      }
    } catch (err) {
      console.error('❌ Error fetching progress entities:', err);
      setProgressEntities([]);
    }
  };

  useEffect(() => {
    if (cohortId) {
      fetchCohortData();
      fetchTeams();
      fetchProgressEntities();
    }
  }, [cohortId]);

  // Handlers
  const handleCreateTeam = (success: boolean) => {
    if (success) {
      fetchTeams();
    }
    setShowCreateModal(false);
  };

  const handleUpdateTeam = (team: Team) => {
    setSelectedTeam(team);
    setShowUpdateModal(true);
  };

  const handleUpdateComplete = (success: boolean) => {
    if (success) {
      fetchTeams();
    }
    setShowUpdateModal(false);
    setSelectedTeam(null);
  };

  const handleDeleteClick = (team: Team) => {
    setTeamToDelete(team);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!teamToDelete) return;

    try {
      setDeleting(true);
      const result = await supervisorTeamApi.deleteTeam(teamToDelete.team_id);

      if (result.success) {
        console.log('Team deleted successfully');
        fetchTeams();
        setShowDeleteConfirm(false);
        setTeamToDelete(null);
      } else {
        alert(`Failed to delete team: ${result.message}`);
      }
    } catch (err) {
      console.error('Error deleting team:', err);
      alert(`Error deleting team: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setDeleting(false);
    }
  };

  // Filter teams
  const filteredTeams = teams.filter(team => {
    const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get all members combined
  const allMembers = [
    ...members.supervisors.map((m: any) => ({ ...m, type: 'supervisor' })),
    ...members.mentors.map((m: any) => ({ ...m, type: 'mentor' })),
    ...members.students.map((m: any) => ({ ...m, type: 'student' }))
  ];

  // Filter members by category and search
  const getFilteredMembers = (category: 'all' | 'supervisors' | 'mentors' | 'students') => {
    let filtered = category === 'all' 
      ? allMembers 
      : category === 'supervisors'
      ? members.supervisors.map((m: any) => ({ ...m, type: 'supervisor' }))
      : category === 'mentors'
      ? members.mentors.map((m: any) => ({ ...m, type: 'mentor' }))
      : members.students.map((m: any) => ({ ...m, type: 'student' }));

    if (memberSearchTerm) {
      const searchLower = memberSearchTerm.toLowerCase();
      filtered = filtered.filter((member: any) => 
        member.name?.toLowerCase().includes(searchLower) ||
        member.email?.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["supervisor"]}>
        <ProfileCompletionGuard>
          <DashboardLayout>
            <div className="space-y-6 p-6">
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
                  ))}
                </div>
              </div>
            </div>
          </DashboardLayout>
        </ProfileCompletionGuard>
      </ProtectedRoute>
    );
  }

  if (error || !cohort) {
    return (
      <ProtectedRoute allowedRoles={["supervisor"]}>
        <ProfileCompletionGuard>
          <DashboardLayout>
            <div className="space-y-6 p-6">
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Cohort</h4>
                <p className="text-sm text-red-600 mb-4">{error}</p>
                <Buttons onClick={() => router.back()}>
                  Go Back
                </Buttons>
              </div>
            </div>
          </DashboardLayout>
        </ProfileCompletionGuard>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["supervisor"]}>
      <ProfileCompletionGuard>
        <DashboardLayout>
          <div className="space-y-8 p-6 bg-gradient-to-br from-gray-50 via-white to-gray-50 min-h-screen">
            {/* Header */}
            <div style={{ background: '#0c1e74' }} className="rounded-2xl shadow-xl border-0 p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <Buttons 
                      onClick={() => router.back()}
                      className="bg-white/20 hover:bg-white/30 text-white border-0"
                      size="small"
                    >
                      <ArrowLeft size={18} className="mr-2" />
                      Back
                    </Buttons>
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Users2 className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold text-white">Manage Teams</h1>
                      <p className="text-white/90 text-lg mt-1">{cohort.name}</p>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <Buttons 
                    onClick={fetchTeams}
                    className="bg-white/20 hover:bg-white/30 text-white border-0"
                  >
                    <RefreshCw size={18} className="mr-2" />
                    Refresh
                  </Buttons>
                  <Buttons 
                    onClick={() => setShowCreateModal(true)}
                    className="bg-white hover:bg-gray-50 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5" 
                    style={{ color: '#0c1e74' }}
                  >
                    <Plus size={18} className="mr-2" />
                    Create Team
                  </Buttons>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                    <Users2 className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Teams</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{teams.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                    <Users className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Members</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {teams.reduce((sum, team) => sum + (team.member_count || 0), 0)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
                    <Crown className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Team Leaders</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{teams.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl">
                    <Calendar className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Avg Members</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {teams.length > 0 
                        ? Math.round(teams.reduce((sum, team) => sum + (team.member_count || 0), 0) / teams.length)
                        : 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs Navigation */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-50/50">
                <nav className="flex space-x-1 px-6">
                  <button
                    onClick={() => setActiveTab('teams')}
                    className={`flex items-center space-x-2 py-4 px-6 border-b-2 font-semibold text-sm transition-all duration-200 ${
                      activeTab === 'teams'
                        ? 'border-blue-500 text-blue-600 bg-blue-50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Users2 size={18} />
                    <span>Teams</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('members')}
                    className={`flex items-center space-x-2 py-4 px-6 border-b-2 font-semibold text-sm transition-all duration-200 ${
                      activeTab === 'members'
                        ? 'border-blue-500 text-blue-600 bg-blue-50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Users size={18} />
                    <span>Members</span>
                  </button>
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'teams' ? (
                  <>
                    {/* Search and Filter */}
                    <div className="mb-6">
                      <div className="flex space-x-4">
                        <div className="flex-1">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                            <input
                              type="text"
                              placeholder="Search teams by name or description..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Filter className="text-gray-400" size={18} />
                          <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="all">All Teams</option>
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Teams Grid */}
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-50/50">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Teams ({filteredTeams.length})
                        </h3>
                      </div>

                      <div className="p-6">
                        {filteredTeams.length === 0 ? (
                          <div className="text-center py-16">
                            <Users2 className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                            <h4 className="text-lg font-semibold text-gray-900 mb-2">
                              {teams.length === 0 ? 'No Teams Yet' : 'No Teams Found'}
                            </h4>
                            <p className="text-gray-500 mb-6">
                              {teams.length === 0 
                                ? 'Create your first team to get started.' 
                                : 'Try adjusting your search or filter criteria.'}
                            </p>
                            {teams.length === 0 && (
                              <Buttons onClick={() => setShowCreateModal(true)}>
                                <Plus size={16} className="mr-2" />
                                Create First Team
                              </Buttons>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredTeams.map((team) => (
                              <div 
                                key={team.team_id} 
                                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-blue-300 transition-all duration-300"
                              >
                                <div className="flex items-center justify-between mb-4">
                                  <h4 className="font-bold text-lg text-gray-900">{team.name}</h4>
                                  <div className="flex space-x-2">
                                    <Buttons 
                                      variant="outlined" 
                                      size="small"
                                      onClick={() => handleUpdateTeam(team)}
                                      className="text-blue-600 hover:text-blue-800 border-blue-300 hover:border-blue-500"
                                    >
                                      <Edit size={14} />
                                    </Buttons>
                                    <Buttons 
                                      variant="outlined" 
                                      size="small"
                                      onClick={() => handleDeleteClick(team)}
                                      className="text-red-600 hover:text-red-800 border-red-300 hover:border-red-500"
                                    >
                                      <Trash2 size={14} />
                                    </Buttons>
                                  </div>
                                </div>

                                <div className="space-y-3">
                                  <p className="text-sm text-gray-600 line-clamp-2">
                                    {team.description || 'No description provided.'}
                                  </p>

                                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <Users2 size={16} className="text-gray-400" />
                                    <span>{team.member_count || 0} member{team.member_count !== 1 ? 's' : ''}</span>
                                  </div>

                                  {team.members && team.members.length > 0 && (
                                    <div className="space-y-2">
                                      <div className="flex items-center space-x-2 text-sm">
                                        <Crown className="text-yellow-600" size={16} />
                                        <span className="font-semibold text-gray-700">Leader:</span>
                                        <span className="text-gray-600">
                                          {team.members.find((m: any) => m.role === 'leader')?.first_name || 
                                           team.members[0]?.first_name || 'N/A'} {' '}
                                          {team.members.find((m: any) => m.role === 'leader')?.last_name || 
                                           team.members[0]?.last_name || ''}
                                        </span>
                                      </div>
                                      <div className="text-sm text-gray-600">
                                        <span className="font-semibold">Members: </span>
                                        {team.members.slice(0, 3).map((member: any, idx: number) => (
                                          <span key={member.user_id}>
                                            {member.first_name} {member.last_name}
                                            {idx < Math.min(team.members.length, 3) - 1 ? ', ' : ''}
                                          </span>
                                        ))}
                                        {team.members.length > 3 && (
                                          <span className="text-gray-500"> +{team.members.length - 3} more</span>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {team.linked_entity && (
                                    <div className="pt-2 border-t border-gray-200">
                                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                                        <span>Linked Entity:</span>
                                        <span className="font-semibold">{team.linked_entity.entity_name}</span>
                                      </div>
                                    </div>
                                  )}

                                  <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                                    <span>Created: {formatDate(team.created_at)}</span>
                                    {team.updated_at && team.updated_at !== team.created_at && (
                                      <span>Updated: {formatDate(team.updated_at)}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Members Search and Category Filter */}
                    <div className="mb-6">
                      <div className="flex space-x-4">
                        <div className="flex-1">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                            <input
                              type="text"
                              placeholder="Search members by name or email..."
                              value={memberSearchTerm}
                              onChange={(e) => setMemberSearchTerm(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Filter className="text-gray-400" size={18} />
                          <select
                            value={memberCategory}
                            onChange={(e) => setMemberCategory(e.target.value as any)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="all">All Members</option>
                            <option value="supervisors">Supervisors</option>
                            <option value="mentors">Mentors</option>
                            <option value="students">Students</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Members Sections */}
                    <div className="space-y-6">
                      {/* All Members Section */}
                      {memberCategory === 'all' && (
                        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-50/50">
                            <div className="flex items-center space-x-2">
                              <Users className="text-blue-600" size={20} />
                              <h3 className="text-lg font-semibold text-gray-900">
                                All Members ({getFilteredMembers('all').length})
                              </h3>
                            </div>
                          </div>
                          <div className="p-6">
                            {getFilteredMembers('all').length === 0 ? (
                              <div className="text-center py-8">
                                <Users className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                                <p className="text-gray-500">No members found</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {getFilteredMembers('all').map((member: any) => (
                                  <div key={member.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                    <div className="flex items-start space-x-3">
                                      <div className={`p-2 rounded-lg ${
                                        member.type === 'supervisor' ? 'bg-purple-100' :
                                        member.type === 'mentor' ? 'bg-green-100' :
                                        'bg-blue-100'
                                      }`}>
                                        {member.type === 'supervisor' ? (
                                          <Briefcase className={member.type === 'supervisor' ? 'text-purple-600' : ''} size={20} />
                                        ) : member.type === 'mentor' ? (
                                          <UserCircle className="text-green-600" size={20} />
                                        ) : (
                                          <GraduationCap className="text-blue-600" size={20} />
                                        )}
                                      </div>
                                      <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900">{member.name}</h4>
                                        <div className="flex items-center space-x-1 text-sm text-gray-500 mt-1">
                                          <Mail size={14} />
                                          <span>{member.email}</span>
                                        </div>
                                        <span className={`inline-block mt-2 px-2 py-1 text-xs rounded ${
                                          member.type === 'supervisor' ? 'bg-purple-100 text-purple-700' :
                                          member.type === 'mentor' ? 'bg-green-100 text-green-700' :
                                          'bg-blue-100 text-blue-700'
                                        }`}>
                                          {member.type === 'supervisor' ? 'Supervisor' :
                                           member.type === 'mentor' ? 'Mentor' : 'Student'}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Supervisors Section */}
                      {(memberCategory === 'all' || memberCategory === 'supervisors') && (
                        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-purple-50/50">
                            <div className="flex items-center space-x-2">
                              <Briefcase className="text-purple-600" size={20} />
                              <h3 className="text-lg font-semibold text-gray-900">
                                Supervisors ({getFilteredMembers('supervisors').length})
                              </h3>
                            </div>
                          </div>
                          <div className="p-6">
                            {getFilteredMembers('supervisors').length === 0 ? (
                              <div className="text-center py-8">
                                <Briefcase className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                                <p className="text-gray-500">No supervisors found</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {getFilteredMembers('supervisors').map((supervisor: any) => (
                                  <div key={supervisor.id} className="border border-purple-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-purple-50/50">
                                    <div className="flex items-start space-x-3">
                                      <div className="p-2 rounded-lg bg-purple-100">
                                        <Briefcase className="text-purple-600" size={20} />
                                      </div>
                                      <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900">{supervisor.name}</h4>
                                        <div className="flex items-center space-x-1 text-sm text-gray-500 mt-1">
                                          <Mail size={14} />
                                          <span>{supervisor.email}</span>
                                        </div>
                                        {supervisor.department && (
                                          <p className="text-sm text-gray-600 mt-1">Department: {supervisor.department}</p>
                                        )}
                                        {supervisor.specialization && (
                                          <p className="text-sm text-gray-600">Specialization: {supervisor.specialization}</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Mentors Section */}
                      {(memberCategory === 'all' || memberCategory === 'mentors') && (
                        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-green-50 to-green-50/50">
                            <div className="flex items-center space-x-2">
                              <UserCircle className="text-green-600" size={20} />
                              <h3 className="text-lg font-semibold text-gray-900">
                                Mentors ({getFilteredMembers('mentors').length})
                              </h3>
                            </div>
                          </div>
                          <div className="p-6">
                            {getFilteredMembers('mentors').length === 0 ? (
                              <div className="text-center py-8">
                                <UserCircle className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                                <p className="text-gray-500">No mentors found</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {getFilteredMembers('mentors').map((mentor: any) => (
                                  <div key={mentor.id} className="border border-green-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-green-50/50">
                                    <div className="flex items-start space-x-3">
                                      <div className="p-2 rounded-lg bg-green-100">
                                        <UserCircle className="text-green-600" size={20} />
                                      </div>
                                      <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900">{mentor.name}</h4>
                                        <div className="flex items-center space-x-1 text-sm text-gray-500 mt-1">
                                          <Mail size={14} />
                                          <span>{mentor.email}</span>
                                        </div>
                                        {mentor.specialization && (
                                          <p className="text-sm text-gray-600 mt-1">Specialization: {mentor.specialization}</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Students Section */}
                      {(memberCategory === 'all' || memberCategory === 'students') && (
                        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-50/50">
                            <div className="flex items-center space-x-2">
                              <GraduationCap className="text-blue-600" size={20} />
                              <h3 className="text-lg font-semibold text-gray-900">
                                Students ({getFilteredMembers('students').length})
                              </h3>
                            </div>
                          </div>
                          <div className="p-6">
                            {getFilteredMembers('students').length === 0 ? (
                              <div className="text-center py-8">
                                <GraduationCap className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                                <p className="text-gray-500">No students found</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {getFilteredMembers('students').map((student: any) => (
                                  <div key={student.id} className="border border-blue-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-blue-50/50">
                                    <div className="flex items-start space-x-3">
                                      <div className="p-2 rounded-lg bg-blue-100">
                                        <GraduationCap className="text-blue-600" size={20} />
                                      </div>
                                      <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900">{student.name}</h4>
                                        <div className="flex items-center space-x-1 text-sm text-gray-500 mt-1">
                                          <Mail size={14} />
                                          <span>{student.email}</span>
                                        </div>
                                        {student.studentId && (
                                          <p className="text-sm text-gray-600 mt-1">ID: {student.studentId}</p>
                                        )}
                                        {student.program && (
                                          <p className="text-sm text-gray-600">Program: {student.program}</p>
                                        )}
                                        {student.yearOfStudy && (
                                          <p className="text-sm text-gray-600">Year: {student.yearOfStudy}</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>

          {/* Modals */}
          {showCreateModal && (
            <TeamCreationModal
              cohortId={cohortId}
              cohortName={cohort?.name}
              students={members.students}
              linkedEntityId={progressEntities.length > 0 ? progressEntities[0].id : undefined}
              onClose={() => setShowCreateModal(false)}
              onComplete={handleCreateTeam}
            />
          )}

          {showUpdateModal && selectedTeam && (
            <UpdateTeamModal
              team={selectedTeam}
              cohortId={cohortId}
              cohortName={cohort?.name}
              students={members.students}
              onClose={() => {
                setShowUpdateModal(false);
                setSelectedTeam(null);
              }}
              onComplete={handleUpdateComplete}
            />
          )}

          {/* Delete Confirmation Modal */}
          {showDeleteConfirm && teamToDelete && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-bold text-gray-900">Delete Team</h3>
                </div>
                <div className="px-6 py-4">
                  <p className="text-gray-600">
                    Are you sure you want to delete <span className="font-semibold">{teamToDelete.name}</span>? 
                    This action cannot be undone.
                  </p>
                </div>
                <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                  <Buttons 
                    variant="outlined" 
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setTeamToDelete(null);
                    }}
                    disabled={deleting}
                  >
                    Cancel
                  </Buttons>
                  <Buttons 
                    variant="contained"
                    color="error"
                    onClick={handleDeleteConfirm}
                    disabled={deleting}
                  >
                    {deleting ? 'Deleting...' : 'Delete Team'}
                  </Buttons>
                </div>
              </div>
            </div>
          )}
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}

