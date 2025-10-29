import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../../components/guards/ProfileCompletionGuard';
import { fetchSupervisorCohortsByID, SupervisorCohortAPI } from '../../../../../lib/api/cohorts';
import { supervisorWeeklyReportApi } from '../../../../../lib/api/reports';
import { supervisorProgressEntityApi } from '../../../../../lib/api/progress-entity';
import { ProgressEntityData } from '../../../../../lib/api/progress-entity';
import { supervisorTeamApi, Team } from '../../../../../lib/api/teams';
import { 
  Users, 
  Calendar, 
  FileText, 
  BarChart3, 
  Plus, 
  Settings, 
  Bell, 
  MessageSquare,
  UserPlus,
  UserCheck,
  Users2,
  ClipboardList,
  TrendingUp,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  Search,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { Buttons } from '../../../../../components/buttons/index';

// Import modal components
import AddMentorToCohortModal from '../../../../../components/modals/supervisor/AddMentorToCohortModal';
import MentorAssignmentModal from '../../../../../components/modals/supervisor/MentorAssignmentModal';
import TeamCreationModal from '../../../../../components/modals/supervisor/TeamCreationModal';
import EventCreationModal from '../../../../../components/modals/supervisor/EventCreationModal';
import AnnouncementModal from '../../../../../components/modals/supervisor/AnnouncementModal';
import ProgressReviewModal from '../../../../../components/modals/supervisor/ProgressReviewModal';

interface CohortDetailsPageProps {}

export default function CohortDetailsPage({}: CohortDetailsPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const cohortId = id as string;

  // State management
  const [cohort, setCohort] = useState<SupervisorCohortAPI | null>(null);
  const [members, setMembers] = useState<any>({ supervisors: [], students: [], mentors: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal states
  const [showAddMentorModal, setShowAddMentorModal] = useState(false);
  const [showAssignStudentsModal, setShowAssignStudentsModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);

  // Teams data from API
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);

  const [events, setEvents] = useState([
    {
      id: '1',
      title: 'Weekly Progress Review',
      date: '2024-02-15',
      time: '10:00 AM',
      type: 'meeting',
      attendees: 12,
      status: 'upcoming'
    },
    {
      id: '2',
      title: 'Project Presentation',
      date: '2024-02-20',
      time: '2:00 PM',
      type: 'presentation',
      attendees: 15,
      status: 'upcoming'
    }
  ]);

  const [announcements, setAnnouncements] = useState([
    {
      id: '1',
      title: 'Important: Project Deadline Extension',
      content: 'The project deadline has been extended by one week due to technical issues.',
      author: 'Dr. Sarah Johnson',
      createdAt: '2024-02-10',
      priority: 'high'
    },
    {
      id: '2',
      title: 'Weekly Meeting Schedule',
      content: 'Please note that our weekly meetings will now be held on Tuesdays at 10 AM.',
      author: 'Dr. Sarah Johnson',
      createdAt: '2024-02-08',
      priority: 'medium'
    }
  ]);

  const [progressReports, setProgressReports] = useState<any[]>([]);
  const [progressEntities, setProgressEntities] = useState<ProgressEntityData[]>([]);
  const [entitiesLoading, setEntitiesLoading] = useState(false);

  const fetchCohortData = async () => {
    if (!cohortId) {
      setError('No cohort ID provided');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);

      console.log('📡 Fetching supervisor cohort by ID...');
      console.log('🔍 Cohort ID:', cohortId);
      
      // Fetch the specific cohort by ID
      const apiResponse = await fetchSupervisorCohortsByID(cohortId);
      
      // Log the COMPLETE response structure for debugging
      console.log('📥 ========== FULL API RESPONSE ==========');
      console.log('📥 Received API response:', apiResponse);
      console.log('📥 Response type:', typeof apiResponse);
      console.log('📥 Response keys:', Object.keys(apiResponse || {}));
      if ((apiResponse as any)?.data) {
        console.log('📥 Data keys:', Object.keys((apiResponse as any).data));
        console.log('📥 Data structure:', JSON.stringify((apiResponse as any).data, null, 2));
      }
      console.log('📥 Full response as JSON:', JSON.stringify(apiResponse, null, 2));
      console.log('📥 ========================================');
      
      // Try multiple possible response structures to handle different API versions
      let cohortData = null;
      
      // Structure 1: { data: { cohorts: [...] }, status, status_code }
      if ((apiResponse as any)?.data?.cohorts?.[0]) {
        cohortData = (apiResponse as any)?.data?.cohorts?.[0];
        console.log('✅ Found cohort using structure 1 (data.cohorts[0])');
      }
      // Structure 2: { data: { cohort: {...} } }
      else if ((apiResponse as any)?.data?.cohort) {
        cohortData = (apiResponse as any)?.data?.cohort;
        console.log('✅ Found cohort using structure 2 (data.cohort)');
      }
      // Structure 3: Direct cohort object
      else if ((apiResponse as any)?.cohort) {
        cohortData = (apiResponse as any)?.cohort;
        console.log('✅ Found cohort using structure 3 (cohort)');
      }
      // Structure 4: Data itself is the cohort (for single cohort responses)
      else if ((apiResponse as any)?.data && !(apiResponse as any)?.data?.cohorts) {
        // Check if data has cohort_id (meaning it's the cohort object itself)
        if ((apiResponse as any)?.data?.cohort_id) {
          cohortData = (apiResponse as any)?.data;
          console.log('✅ Found cohort using structure 4 (data itself)');
        }
      }
      // Fallback: use the entire response if it looks like a cohort object
      else if ((apiResponse as any)?.cohort_id) {
        cohortData = apiResponse;
        console.log('✅ Found cohort using fallback 1 (response itself)');
      }
      // Fallback: If response.data is an array and has a cohort with matching ID
      else if (Array.isArray((apiResponse as any)?.data?.cohorts)) {
        const cohortWithId = ((apiResponse as any).data.cohorts as any[]).find((c: any) => c.cohort_id?.toString() === cohortId);
        if (cohortWithId) {
          cohortData = cohortWithId;
          console.log('✅ Found cohort using fallback 2 (array search by ID)');
        }
      }
      // Final fallback: If the response IS the cohort object (single cohort endpoint)
      else if ((apiResponse as any)?.cohort_id || (apiResponse as any)?.name || (apiResponse as any)?.description) {
        cohortData = apiResponse;
        console.log('✅ Found cohort using fallback 3 (response as cohort)');
      }
      
      console.log('📦 Extracted cohort data:', cohortData);
      
      if (!cohortData) {
        // Log the full response for debugging
        console.error('❌ Could not extract cohort data from response:', {
          responseKeys: Object.keys(apiResponse || {}),
          dataKeys: (apiResponse as any)?.data ? Object.keys((apiResponse as any).data) : 'no data property',
          fullResponse: JSON.stringify(apiResponse, null, 2),
          cohortId: cohortId
        });
        
        // Try a last resort: Check if response.data exists and has common cohort fields
        const potentialData = (apiResponse as any)?.data;
        if (potentialData && (potentialData.cohort_id || potentialData.id || potentialData.name)) {
          console.warn('⚠️ Last resort: Using response.data as cohort data');
          cohortData = potentialData;
        } else {
          throw new Error(`Cohort ${cohortId} not found. The API response structure may have changed. Full response logged to console.`);
        }
      }
      
      setCohort(cohortData);
      
      // Extract members from the response if available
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
        // If no members in response, set empty arrays
        setMembers({ supervisors: [], mentors: [], students: [] });
      }

    } catch (err) {
      console.error('❌ Error in fetchCohortData:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch cohort data';
      setError(errorMessage);
      
      // Add helpful troubleshooting information
      console.error('🔍 Troubleshooting information:', {
        cohortId,
        error: errorMessage,
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (cohortId) {
      fetchCohortData();
      fetchWeeklyReports();
      fetchProgressEntities();
      fetchTeams();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cohortId]);

  const fetchWeeklyReports = async () => {
    try {
      console.log('📡 Fetching weekly reports (supervisor view)...');
      const response = await supervisorWeeklyReportApi.getWeeklyReports();
      
      console.log('📥 API Response:', response);
      console.log('📊 Response data type:', typeof response.data);
      console.log('📊 Response data:', response.data);
      console.log('📊 Is array?', Array.isArray(response.data));
      
      if (response.success && response.data) {
        let reportsArray: any[] = [];
        
        // Handle different response structures
        if (Array.isArray(response.data)) {
          console.log('✅ Response data is an array');
          reportsArray = response.data;
        } else if ((response.data as any)?.data && Array.isArray((response.data as any).data)) {
          console.log('⚠️ Found nested data structure, extracting...');
          reportsArray = (response.data as any).data;
        }
        
        if (Array.isArray(reportsArray) && reportsArray.length > 0) {
          // Transform API data to match existing structure
          const transformedReports = reportsArray.map((report: any) => ({
            id: report.id?.toString() || '',
            cohort_id: report.cohort_id,
            cohort_name: report.cohort_name,
            student_id: report.student_id,
            student_name: report.student_name || 'Student',
            studentName: report.student_name || 'Student',
            mentorName: 'Mentor', // TODO: Get actual mentor name from backend
            title: `Week ${report.week_start ? new Date(report.week_start).toLocaleDateString() : 'N/A'} - ${report.week_end ? new Date(report.week_end).toLocaleDateString() : 'N/A'}`,
            week_start: report.week_start,
            week_end: report.week_end,
            work_done: report.work_done || '',
            planned_work: report.planned_work || '',
            next_week: report.next_week || '',
            challenges: report.challenges || '',
            progress_items: report.progress_items || [],
            comments: report.comments || [],
            document_url: report.document_url,
            reviewed_by: report.reviewed_by,
            status: report.status || 'Pending Verification',
            created_at: report.created_at,
            updated_at: report.updated_at,
            submittedAt: report.created_at,
            grade: null,
            feedback: null
          }));
          
          console.log('✅ Transformed reports:', transformedReports);
          setProgressReports(transformedReports);
          console.log('✅ Loaded weekly reports:', transformedReports.length);
        } else {
          console.log('⚠️ No reports found or data is not an array');
          console.log('⚠️ Reports array:', reportsArray);
        }
      } else {
        console.log('⚠️ API response not successful or no data');
      }
    } catch (error) {
      console.error('❌ Error fetching weekly reports:', error);
      // Keep mock data if API fails
    }
  };

  const fetchProgressEntities = async () => {
    if (!cohortId) return;
    
    try {
      setEntitiesLoading(true);
      const cohortIdNum = typeof cohortId === 'string' ? parseInt(cohortId) : cohortId;
      
      // Use the new API with entity_type=cohort and cohort_id filter
      const result = await supervisorProgressEntityApi.getProgressEntities({
        entity_type: 'cohort',
        cohort_id: cohortIdNum
      });
      
      if (result.success && result.data && result.data.data && Array.isArray(result.data.data)) {
        // Filter out proposals if any still come through
        const cohortEntities = result.data.data
          .filter((entity: ProgressEntityData) => {
            // Only show entities that:
            // 1. Belong to this cohort
            // 2. Have a valid cohort_id (not null)
            // 3. Are NOT proposals (exclude if entity_type is 'proposal')
            return entity.cohort_id === cohortIdNum 
              && entity.cohort_id !== null 
              && entity.entity_type?.toLowerCase() !== 'proposal';
          });
        
        setProgressEntities(cohortEntities);
        console.log(`✅ Loaded ${cohortEntities.length} progress entities for cohort ${cohortIdNum}`);
      } else {
        console.warn('⚠️ No progress entities found or invalid response format:', result);
        setProgressEntities([]);
      }
    } catch (err) {
      console.error('❌ Error fetching progress entities:', err);
      setProgressEntities([]);
    } finally {
      setEntitiesLoading(false);
    }
  };

  const fetchTeams = async () => {
    if (!cohortId) return;
    
    try {
      setTeamsLoading(true);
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
    } finally {
      setTeamsLoading(false);
    }
  };

  // Helper functions for progress entities display
  const getProgressTypeColor = (progressType: string) => {
    switch (progressType?.toLowerCase()) {
      case 'semester': return 'bg-blue-100 text-blue-800';
      case 'quarter': return 'bg-purple-100 text-purple-800';
      case 'weekly': return 'bg-green-100 text-green-800';
      case 'milestone': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const tabGroups = [
    {
      label: 'Overview',
      tabs: [
        { id: 'overview', label: 'Overview', icon: BarChart3 }
      ]
    },
    {
      label: 'Management',
      tabs: [
        { id: 'members', label: 'Members', icon: Users },
        { id: 'teams', label: 'Teams', icon: Users2 },
        { id: 'progress', label: 'Progress Reports', icon: FileText }
      ]
    },
    {
      label: 'Communications',
      tabs: [
        { id: 'events', label: 'Events', icon: Calendar },
        { id: 'announcements', label: 'Announcements', icon: Bell }
      ]
    }
  ];

  const tabs = tabGroups.flatMap(group => group.tabs);

  const handleAddMentor = (success: boolean) => {
    if (success) {
      fetchCohortData(); // Refresh data
    }
    setShowAddMentorModal(false);
  };

  const handleAssignStudents = (success: boolean) => {
    if (success) {
      fetchCohortData(); // Refresh data
    }
    setShowAssignStudentsModal(false);
  };

  const handleTeamCreation = (success: boolean) => {
    if (success) {
      // Refresh teams data
      fetchTeams();
      console.log('Team created successfully');
    }
    setShowTeamModal(false);
  };

  const handleEventCreation = (success: boolean) => {
    if (success) {
      // Refresh events data
      console.log('Event created successfully');
    }
    setShowEventModal(false);
  };

  const handleAnnouncementCreation = (success: boolean) => {
    if (success) {
      // Refresh announcements data
      console.log('Announcement created successfully');
    }
    setShowAnnouncementModal(false);
  };

  const handleProgressReview = (success: boolean) => {
    if (success) {
      // Refresh progress reports data
      console.log('Progress reviewed successfully');
    }
    setShowProgressModal(false);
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <TrendingUp className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">{cohort.name}</h1>
                  </div>
                  <p className="text-white/90 text-lg mt-2 max-w-2xl">{cohort.description}</p>
                  <div className="flex items-center space-x-6 mt-4 text-sm text-white/90">
                    <div className="flex items-center space-x-2">
                      <Users size={16} />
                      <span>{members.students.length} Students</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center space-x-2">
                      <UserCheck size={16} />
                      <span>{members.supervisors.length} Supervisors</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center space-x-2">
                      <Users size={16} />
                      <span>{members.mentors.length} Mentors</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <Buttons onClick={() => setShowEventModal(true)} className="bg-white hover:bg-gray-50 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5" style={{ color: '#0c1e74' }}>
                    <Calendar size={18} className="mr-2" />
                    Create Event
                  </Buttons>
                  <Buttons onClick={() => setShowAnnouncementModal(true)} className="bg-white hover:bg-gray-50 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5" style={{ color: '#0c1e74' }}>
                    <Bell size={18} className="mr-2" />
                    Announcement
                  </Buttons>
                  <Buttons className="bg-white hover:bg-gray-50 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5" style={{ color: '#0c1e74' }}>
                    <Settings size={18} className="mr-2" />
                    Settings
                  </Buttons>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Users className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Members</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{members.students.length + members.supervisors.length + members.mentors.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Users2 className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Teams</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {teamsLoading ? (
                        <span className="text-gray-400">...</span>
                      ) : (
                        teams.length
                      )}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <FileText className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Progress Reports</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{progressReports.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <TrendingUp className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Avg Progress</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">68%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-50/50">
                <div className="px-6 py-3">
                  {tabGroups.map((group) => (
                    <div key={group.label} className="mb-2 last:mb-0">
                      <div className="flex items-center space-x-2 py-1">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider px-2">
                          {group.label}
                        </span>
                        <div className="flex-1 border-b border-gray-200"></div>
                      </div>
                      <nav className="flex space-x-1 overflow-x-auto scrollbar-hide mt-2">
                        {group.tabs.map((tab) => {
                          const Icon = tab.icon;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => setActiveTab(tab.id)}
                              className={`flex items-center space-x-2 py-3 px-3 border-b-2 font-semibold text-sm transition-all duration-200 whitespace-nowrap relative ${
                                activeTab === tab.id
                                  ? 'border-purple-500 text-purple-600 bg-purple-50 font-bold'
                                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              <Icon size={16} />
                              <span>{tab.label}</span>
                              {activeTab === tab.id && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500" />
                              )}
                            </button>
                          );
                        })}
                      </nav>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-8">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cohort Progress</h3>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Overall Progress</span>
                            <span className="text-sm font-medium text-gray-900">68%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full" style={{ width: '68%' }}></div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Completed Tasks:</span>
                              <span className="ml-2 font-medium">24/35</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Active Students:</span>
                              <span className="ml-2 font-medium">{members.students.length}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">Alice Johnson submitted progress report</span>
                            <span className="text-xs text-gray-400">2 hours ago</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">New team "Gamma" created</span>
                            <span className="text-xs text-gray-400">1 day ago</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">Weekly meeting scheduled</span>
                            <span className="text-xs text-gray-400">2 days ago</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Progress Entities Section */}
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-teal-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                              <BarChart3 size={20} className="mr-2 text-teal-600" />
                              Progress Entities
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">Track progress entities for this cohort</p>
                          </div>
                          <Buttons
                            onClick={fetchProgressEntities}
                            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-all"
                            disabled={entitiesLoading}
                          >
                            <RefreshCw size={18} className={entitiesLoading ? 'animate-spin' : ''} />
                          </Buttons>
                        </div>
                      </div>

                      <div className="p-6">
                        {entitiesLoading ? (
                          <div className="flex items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-4 border-teal-100 border-t-teal-600"></div>
                            <span className="ml-3 text-gray-600">Loading progress entities...</span>
                          </div>
                        ) : progressEntities.length === 0 ? (
                          <div className="text-center py-8">
                            <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
                            <h4 className="text-lg font-semibold text-gray-900 mb-2">No Progress Entities</h4>
                            <p className="text-gray-500">This cohort doesn't have any progress entities yet.</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Entity Name
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Progress Type
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Performance
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Dates
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {progressEntities.map((entity) => (
                                  <tr key={entity.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="text-sm font-medium text-gray-900">{entity.entity_name}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getProgressTypeColor(entity.progress_type)}`}>
                                        {entity.progress_type}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(entity.status)}`}>
                                        {entity.status}
                                      </span>
                                      {entity.is_archived && (
                                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                          Archived
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="text-sm text-gray-900">
                                        {entity.performance !== null && entity.performance !== undefined ? `${entity.performance}%` : 'N/A'}
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="text-sm text-gray-900">
                                        <div>Start: {formatDate(entity.start_date || '')}</div>
                                        <div className="text-xs text-gray-500">End: {formatDate(entity.end_date || '')}</div>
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
                  </div>
                )}

                {/* Members Tab */}
                {activeTab === 'members' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Cohort Members</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={() => setShowAddMentorModal(true)}>
                          <UserPlus size={16} className="mr-2" />
                          Add Mentor
                        </Buttons>
                        <Buttons variant="outlined" onClick={() => setShowAssignStudentsModal(true)}>
                          <UserCheck size={16} className="mr-2" />
                          Assign Students
                        </Buttons>
                      </div>
                    </div>

                    {/* Search and Filter */}
                    <div className="flex space-x-4">
                      <div className="flex-1">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                          <input
                            type="text"
                            placeholder="Search members..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="all">All Roles</option>
                        <option value="supervisor">Supervisors</option>
                        <option value="mentor">Mentors</option>
                        <option value="student">Students</option>
                      </select>
                    </div>

                    {/* Members Table */}
                    <div className="overflow-x-auto shadow-sm border border-gray-200 rounded-xl">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {members.supervisors.map((supervisor: any, index: number) => (
                            <tr key={`supervisor-${index}`} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                                    <UserCheck className="h-5 w-5 text-purple-600" />
                                  </div>
                                  <div>
                                    <div className="font-semibold text-gray-900">{supervisor.name}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                                  Supervisor
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {supervisor.email || 'N/A'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200">
                                  Active
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <button className="text-blue-600 hover:text-blue-800 font-medium">
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                          {members.mentors.map((mentor: any, index: number) => (
                            <tr key={`mentor-${index}`} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                    <UserPlus className="h-5 w-5 text-blue-600" />
                                  </div>
                                  <div>
                                    <div className="font-semibold text-gray-900">{mentor.name}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                                  Mentor
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {mentor.email || 'N/A'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200">
                                  Active
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <button className="text-blue-600 hover:text-blue-800 font-medium">
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                          {members.students.map((student: any, index: number) => (
                            <tr key={`student-${index}`} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                    <Users className="h-5 w-5 text-green-600" />
                                  </div>
                                  <div>
                                    <div className="font-semibold text-gray-900">{student.name}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200">
                                  Student
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {student.email || 'N/A'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200">
                                  Active
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <button className="text-blue-600 hover:text-blue-800 font-medium">
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                          {members.supervisors.length === 0 && members.mentors.length === 0 && members.students.length === 0 && (
                            <tr>
                              <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                No members found in this cohort yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Teams Tab */}
                {activeTab === 'teams' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Teams</h3>
                      <div className="flex space-x-3">
                        <Buttons 
                          variant="outlined"
                          onClick={() => router.push(`/dashboard/supervisor/cohorts/${cohortId}/manage-teams`)}
                        >
                          <Settings size={16} className="mr-2" />
                          Manage Teams
                        </Buttons>
                        <Buttons onClick={() => setShowTeamModal(true)}>
                          <Plus size={16} className="mr-2" />
                          Create Team
                        </Buttons>
                        <Buttons 
                          variant="outlined"
                          onClick={fetchTeams}
                          disabled={teamsLoading}
                        >
                          <RefreshCw size={16} className={`mr-2 ${teamsLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
                      </div>
                    </div>

                    {teamsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-100 border-t-blue-600"></div>
                        <span className="ml-3 text-gray-600">Loading teams...</span>
                      </div>
                    ) : teams.length === 0 ? (
                      <div className="text-center py-12">
                        <Users2 size={48} className="mx-auto text-gray-400 mb-4" />
                        <h4 className="text-lg font-semibold text-gray-900 mb-2">No Teams Yet</h4>
                        <p className="text-gray-500 mb-4">This cohort doesn't have any teams yet.</p>
                        <Buttons onClick={() => setShowTeamModal(true)}>
                          <Plus size={16} className="mr-2" />
                          Create Your First Team
                        </Buttons>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {teams.map((team) => {
                          // Format member names from the Team interface
                          const memberNames = team.members
                            .map((member) => `${member.first_name} ${member.last_name}`)
                            .join(', ');
                          
                          // Get linked entity name if available
                          const linkedEntityName = team.linked_entity?.entity_name || 'N/A';
                          
                          return (
                            <div key={team.team_id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-semibold text-gray-900">{team.name}</h4>
                                <div className="flex space-x-2">
                                  <Buttons variant="outlined" size="small">
                                    <Edit size={14} />
                                  </Buttons>
                                  <Buttons variant="outlined" size="small">
                                    <Trash2 size={14} />
                                  </Buttons>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">Members ({team.member_count}):</span> {memberNames || 'No members'}
                                </p>
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">Linked Entity:</span> {linkedEntityName}
                                </p>
                                {team.description && (
                                  <p className="text-sm text-gray-500 italic">{team.description}</p>
                                )}
                                <div className="flex items-center justify-between text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100">
                                  <span>Created: {new Date(team.created_at).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Progress Reports Tab */}
                {activeTab === 'progress' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Progress Reports</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined">
                          <Filter size={16} className="mr-2" />
                          Filter
                        </Buttons>
                        <Buttons variant="outlined">
                          <Download size={16} className="mr-2" />
                          Export
                        </Buttons>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mentor</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {progressReports.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center">
                                  <FileText className="h-12 w-12 text-gray-400 mb-4" />
                                  <h4 className="text-lg font-semibold text-gray-700 mb-2">No Progress Reports Yet</h4>
                                  <p className="text-sm text-gray-500">No student reports have been submitted in this cohort.</p>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            progressReports.map((report) => (
                            <tr key={report.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {report.studentName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {report.mentorName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {report.title}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  report.status === 'submitted' 
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                                }`}>
                                  {report.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(report.submittedAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {report.grade || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <Buttons variant="outlined" size="small" onClick={() => setShowProgressModal(true)}>
                                    <Eye size={14} />
                                  </Buttons>
                                  {report.status === 'submitted' && (
                                    <Buttons variant="outlined" size="small">
                                      <Edit size={14} />
                                    </Buttons>
                                  )}
                                </div>
                              </td>
                            </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Events Tab */}
                {activeTab === 'events' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Events</h3>
                      <Buttons onClick={() => setShowEventModal(true)}>
                        <Plus size={16} className="mr-2" />
                        Create Event
                      </Buttons>
                    </div>

                    <div className="space-y-4">
                      {events.map((event) => (
                        <div key={event.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <Calendar className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{event.title}</h4>
                                <p className="text-sm text-gray-600">
                                  {new Date(event.date).toLocaleDateString()} at {event.time}
                                </p>
                                <p className="text-sm text-gray-500">{event.attendees} attendees</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                event.status === 'upcoming' 
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {event.status}
                              </span>
                              <Buttons variant="outlined" size="small">
                                <Edit size={14} />
                              </Buttons>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Announcements Tab */}
                {activeTab === 'announcements' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Announcements</h3>
                      <Buttons onClick={() => setShowAnnouncementModal(true)}>
                        <Plus size={16} className="mr-2" />
                        Create Announcement
                      </Buttons>
                    </div>

                    <div className="space-y-4">
                      {announcements.map((announcement) => (
                        <div key={announcement.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-4">
                              <div className="p-2 bg-orange-100 rounded-lg">
                                <Bell className="h-5 w-5 text-orange-600" />
                              </div>
                              <div>
                                <div className="flex items-center space-x-2 mb-2">
                                  <h4 className="font-semibold text-gray-900">{announcement.title}</h4>
                                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    announcement.priority === 'high' 
                                      ? 'bg-red-100 text-red-800'
                                      : announcement.priority === 'medium'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-green-100 text-green-800'
                                  }`}>
                                    {announcement.priority}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{announcement.content}</p>
                                <p className="text-xs text-gray-500">
                                  By {announcement.author} • {new Date(announcement.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <Buttons variant="outlined" size="small">
                              <Edit size={14} />
                            </Buttons>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Modals */}
          {showAddMentorModal && (
            <AddMentorToCohortModal
              cohortId={cohortId}
              currentMentors={members.supervisors}
              onClose={() => setShowAddMentorModal(false)}
              onComplete={handleAddMentor}
            />
          )}

          {showAssignStudentsModal && (
            <MentorAssignmentModal
              mentor={{
                id: '1',
                name: 'Dr. Sarah Chen',
                email: 'sarah.chen@university.edu',
                specialization: 'Computer Science',
                experience: '5 years',
                department: 'Engineering',
                status: 'active',
                assignedStudents: 3,
                maxStudents: 5,
                performance: {
                  rating: 4.8,
                  completedSessions: 45,
                  totalSessions: 50,
                  studentSatisfaction: 4.9
                },
                joinedAt: '2023-01-15',
                lastActive: '2024-02-10'
              }}
              onClose={() => setShowAssignStudentsModal(false)}
              onComplete={handleAssignStudents}
            />
          )}

          {showTeamModal && (
            <TeamCreationModal
              cohortId={cohortId}
              cohortName={cohort?.name}
              students={members.students}
              linkedEntityId={progressEntities.length > 0 ? progressEntities[0].id : undefined}
              onClose={() => {
                console.log('🔍 Team modal closed. Available progress entities:', progressEntities.length);
                setShowTeamModal(false);
              }}
              onComplete={handleTeamCreation}
            />
          )}

          {showEventModal && (
            <EventCreationModal
              cohortId={cohortId}
              onClose={() => setShowEventModal(false)}
              onComplete={handleEventCreation}
            />
          )}

          {showAnnouncementModal && (
            <AnnouncementModal
              cohortId={cohortId}
              onClose={() => setShowAnnouncementModal(false)}
              onComplete={handleAnnouncementCreation}
            />
          )}

          {showProgressModal && (
            <ProgressReviewModal
              report={progressReports[0]}
              onClose={() => setShowProgressModal(false)}
              onComplete={handleProgressReview}
            />
          )}
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}
