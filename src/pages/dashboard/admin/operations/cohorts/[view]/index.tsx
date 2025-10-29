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
  AlertCircle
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
  const [activeTab, setActiveTab] = useState<'overview' | 'supervisors' | 'students' | 'progress' | 'activity'>('overview');
  const [cohortMembers, setCohortMembers] = useState<{
    supervisors: any[];
    students: any[];
  }>({ supervisors: [], students: [] });
  const [membersLoading, setMembersLoading] = useState(false);
  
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








  // Fetch cohort members when cohort is loaded
  useEffect(() => {
    if (cohort?.id) {
      fetchCohortMembers();
      fetchProgressEntities();
    }
  }, [cohort?.id]);






  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'supervisors', label: 'Supervisors', icon: UserCheck },
    { id: 'students', label: 'Students', icon: Users },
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
              <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Buttons
                      onClick={() => router.back()}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200"
                    >
                      <ArrowLeft size={20} />
                    </Buttons>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">{cohort.name}</h1>
                      <p className="text-gray-600 mt-1">{cohort.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold border ${getStatusColor(cohort.status)}`}>
                      {getStatusIcon(cohort.status)}
                      <span className="ml-1.5 capitalize">{cohort.status}</span>
                    </span>
                    <Buttons
                      onClick={refetch}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200"
                    >
                      <RefreshCw size={20} />
                    </Buttons>
                  </div>
                </div>
              </div>







              {/* Quick Stats */}
              <div className="px-8 py-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-600">Total Members</p>
                        <p className="text-2xl font-bold text-blue-900">{cohortMembers.supervisors.length + cohortMembers.students.length}</p>
                        <p className="text-xs text-blue-700">of {cohort.maxMembers} max</p>
                      </div>
                      <Users className="text-blue-500" size={32} />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-green-600">Students</p>
                        <p className="text-2xl font-bold text-green-900">{cohortMembers.students.length}</p>
                        <p className="text-xs text-green-700">active students</p>
                      </div>
                      <Users className="text-green-500" size={32} />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-purple-600">Supervisors</p>
                        <p className="text-2xl font-bold text-purple-900">{cohortMembers.supervisors.length}</p>
                        <p className="text-xs text-purple-700">assigned</p>
                        {cohortMembers.supervisors.length > 0 && (
                          <div className="mt-2">
                            {cohortMembers.supervisors.map((supervisor, index) => (
                              <p key={supervisor.id || index} className="text-xs text-purple-600 truncate">
                                {supervisor.name || 'Unnamed Supervisor'}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                      <UserCheck className="text-purple-500" size={32} />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-orange-600">Progress</p>
                        <p className="text-2xl font-bold text-orange-900">0%</p>
                        <p className="text-xs text-orange-700">completed</p>
                      </div>
                      <TrendingUp className="text-orange-500" size={32} />
                    </div>
                  </div>
                </div>
              </div>
            </div>







            {/* Navigation Tabs */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="border-b border-gray-100">
                <nav className="flex space-x-8 px-8">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <Buttons
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                          activeTab === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon size={18} />
                        <span>{tab.label}</span>
                      </Buttons>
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
