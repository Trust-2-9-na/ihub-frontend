import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../../components/guards/ProfileCompletionGuard';
import { fetchMentorCohortsByID, fetchMentorCohortMembers, CohortAPI } from '../../../../../lib/api/cohorts';
import { mentorWeeklyReportApi } from '../../../../../lib/api/reports';
import { supervisorTeamApi, Team } from '../../../../../lib/api/teams';
import { mentorProgressItemApi } from '../../../../../lib/api/progress-entity-item';
import { apiClient } from '../../../../../lib/api/apiClient';
import { tokenStorage } from '../../../../../lib/utils/tokenStorage';
import { 
  Users, 
  Calendar, 
  FileText, 
  BarChart3, 
  Plus, 
  Settings, 
  Bell, 
  MessageSquare,
  UserCheck,
  Users2,
  ClipboardList,
  TrendingUp,
  Eye,
  Edit,
  Download,
  Filter,
  Search,
  Star,
  MessageCircle,
  Target,
  RefreshCw,
  ExternalLink,
  UserPlus,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Buttons } from '../../../../../components/buttons/index';

// Import modal components
import MentorEventCreationModal from '../../../../../components/modals/mentor/MentorEventCreationModal';
import MentorAnnouncementModal from '../../../../../components/modals/mentor/MentorAnnouncementModal';
import MentorFeedbackModal from '../../../../../components/modals/mentor/MentorFeedbackModal';
import MentorProgressReviewModal from '../../../../../components/modals/mentor/MentorProgressReviewModal';
import DocumentViewerModal from '../../../../../components/modals/supervisor/DocumentViewerModal';
import ProposalDocumentViewerModal from '../../../../../components/modals/mentor/ProposalDocumentViewerModal';
import CohortMemberDetailsModal from '../../../../../components/modals/mentor/CohortMemberDetailsModal';

interface MentorCohortDetailsPageProps {}

export default function MentorCohortDetailsPage({}: MentorCohortDetailsPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const cohortId = id as string;

  // State management
  const [cohort, setCohort] = useState<CohortAPI | null>(null);
  const [members, setMembers] = useState<any>({ supervisors: [], students: [], mentors: [] });
  const [showMemberDetailsModal, setShowMemberDetailsModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal states
  const [showEventModal, setShowEventModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [selectedProgressReport, setSelectedProgressReport] = useState<any | null>(null);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocumentReportId, setSelectedDocumentReportId] = useState<number | string | null>(null);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(null);

  // Teams and Tasks state
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [progressTasks, setProgressTasks] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [teamTasks, setTeamTasks] = useState<any[]>([]);
  const [teamTasksLoading, setTeamTasksLoading] = useState(false);

  // Student Proposals states
  const [showStudentProposalsModal, setShowStudentProposalsModal] = useState(false);
  const [studentProposals, setStudentProposals] = useState<any[]>([]);
  const [proposalsLoading, setProposalsLoading] = useState(false);
  const [showProposalDocumentViewer, setShowProposalDocumentViewer] = useState(false);
  const [selectedProposalId, setSelectedProposalId] = useState<number | string | null>(null);
  const [selectedProposalDocumentUrl, setSelectedProposalDocumentUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Mock data for assigned students/teams, events, announcements, and progress reports
  const [assignedStudents, setAssignedStudents] = useState([
    {
      id: '1',
      name: 'Alice Johnson',
      email: 'alice.johnson@student.edu',
      specialization: 'Computer Science',
      yearOfStudy: '3rd Year',
      progress: 75,
      lastSubmission: '2024-02-12',
      status: 'active'
    },
    {
      id: '2',
      name: 'Bob Smith',
      email: 'bob.smith@student.edu',
      specialization: 'Data Science',
      yearOfStudy: '2nd Year',
      progress: 60,
      lastSubmission: '2024-02-10',
      status: 'active'
    }
  ]);

  const [assignedTeams, setAssignedTeams] = useState([
    {
      id: '1',
      name: 'Team Alpha',
      members: ['Alice Johnson', 'Bob Smith'],
      progress: 68,
      status: 'active',
      createdAt: '2024-01-15'
    }
  ]);

  const [mentorEvents, setMentorEvents] = useState([
    {
      id: '1',
      title: 'Weekly Team Meeting',
      date: '2024-02-18',
      time: '2:00 PM',
      type: 'meeting',
      attendees: 3,
      status: 'upcoming',
      createdBy: 'mentor'
    },
    {
      id: '2',
      title: 'Code Review Session',
      date: '2024-02-20',
      time: '10:00 AM',
      type: 'workshop',
      attendees: 2,
      status: 'upcoming',
      createdBy: 'mentor'
    }
  ]);

  const [supervisorEvents, setSupervisorEvents] = useState([
    {
      id: '3',
      title: 'Cohort Progress Review',
      date: '2024-02-22',
      time: '3:00 PM',
      type: 'meeting',
      attendees: 15,
      status: 'upcoming',
      createdBy: 'supervisor'
    }
  ]);

  const [mentorAnnouncements, setMentorAnnouncements] = useState([
    {
      id: '1',
      title: 'Important: Code Submission Guidelines',
      content: 'Please ensure all code submissions follow the established coding standards.',
      author: 'Dr. Sarah Chen (Mentor)',
      createdAt: '2024-02-14',
      priority: 'high',
      createdBy: 'mentor'
    }
  ]);

  const [supervisorAnnouncements, setSupervisorAnnouncements] = useState([
    {
      id: '2',
      title: 'Project Deadline Extension',
      content: 'The project deadline has been extended by one week due to technical issues.',
      author: 'Dr. Sarah Johnson (Supervisor)',
      createdAt: '2024-02-10',
      priority: 'high',
      createdBy: 'supervisor'
    }
  ]);

  const [progressReports, setProgressReports] = useState<any[]>([]);
  const [teamReports, setTeamReports] = useState<any[]>([]);
  const [teamReportsLoading, setTeamReportsLoading] = useState(false);

  useEffect(() => {
    if (cohortId) {
      fetchCohortData();
      fetchWeeklyReports();
      fetchTeamWeeklyReports();
      fetchTeams();
      fetchStudentProgressTasks();
      fetchTeamProgressTasks();
      fetchStudentProposals(); // Fetch proposals on component mount
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cohortId]);

  const fetchWeeklyReports = async () => {
    try {
      console.log('📡 Fetching weekly reports (mentor view)...');
      const response = await mentorWeeklyReportApi.getWeeklyReports();
      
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
            feedback: null,
            grade: null,
            needsFeedback: false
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

  const fetchCohortData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch cohort details using mentor-specific API
      const apiResponse = await fetchMentorCohortsByID(cohortId);
      
      // Extract the cohort from the response
      const cohortData = (apiResponse as any)?.data?.cohorts?.[0];
      
      if (!cohortData) {
        throw new Error(`Cohort ${cohortId} not found in the response`);
      }
      
      setCohort(cohortData);
      
      // Fetch members using the dedicated /api/mentor/cohort/members route
      try {
        const membersResponse = await fetchMentorCohortMembers(cohortId);
        
        // Map the members response to the expected format
        const supervisors = (membersResponse.supervisors || []).map((supervisor: any) => ({
          id: supervisor.id?.toString() || '',
          name: supervisor.name || 'Unnamed Supervisor',
          email: supervisor.email || '',
          role: 'Supervisor',
          status: supervisor.status || 'active',
          assignedAt: supervisor.assignedAt || ''
        }));

        const mentors = (membersResponse.mentors || []).map((mentor: any) => ({
          id: mentor.id?.toString() || '',
          name: mentor.name || 'Unnamed Mentor',
          email: mentor.email || '',
          role: 'Mentor',
          status: mentor.status || 'active',
          assignedAt: mentor.assignedAt || ''
        }));

        // Students are also from the members response
        const students = (membersResponse.students || []).map((student: any) => ({
          id: student.id?.toString() || '',
          name: student.name || 'Unnamed Student',
          email: student.email || '',
          role: 'Student',
          status: student.status || 'active',
          assignedAt: student.assignedAt || ''
        }));

        setMembers({ supervisors, students, mentors });
      } catch (membersErr) {
        console.error('Error fetching cohort members:', membersErr);
        // Fallback to extracting from cohort data if the dedicated route fails
        if (cohortData.students || cohortData.supervisors || cohortData.mentors) {
          const supervisors = (cohortData.supervisors || []).map((supervisor: any) => ({
            id: supervisor.user_id?.toString() || '',
            name: supervisor.full_name || 'Unnamed Supervisor',
            email: supervisor.email || '',
            role: 'Supervisor'
          }));

          const students = (cohortData.students || []).map((student: any) => ({
            id: student.user_id?.toString() || '',
            name: student.full_name || 'Unnamed Student',
            email: student.email || '',
            role: 'Student'
          }));

          const mentors = (cohortData.mentors || []).map((mentor: any) => ({
            id: mentor.user_id?.toString() || '',
            name: mentor.full_name || 'Unnamed Mentor',
            email: mentor.email || '',
            role: 'Mentor'
          }));

          setMembers({ supervisors, students, mentors });
        } else {
          setMembers({ supervisors: [], students: [], mentors: [] });
        }
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cohort data');
      console.error('Error fetching cohort data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch student proposals from GetCohorts API (similar to supervisor implementation)
  const fetchStudentProposals = async () => {
    if (!cohortId) return;
    
    try {
      setProposalsLoading(true);
      // Fetch cohorts from mentor API
      const response = await apiClient.get<any>('/api/mentor/cohorts', {
        requireAuth: true,
      });
      
      if (response.success && response.data) {
        console.log('📥 Full API response:', response);
        console.log('🔍 Looking for cohort ID:', cohortId);
        
        // Handle different response structures
        let cohortsData = [];
        if (response.data.cohorts && Array.isArray(response.data.cohorts)) {
          cohortsData = response.data.cohorts;
        } else if (Array.isArray(response.data)) {
          cohortsData = response.data;
        } else if (response.data.data && Array.isArray(response.data.data.cohorts)) {
          cohortsData = response.data.data.cohorts;
        }
        
        // Find the current cohort - try multiple ID field variations
        const currentCohort = cohortsData.find((c: any) => {
          const cId = c.cohort_id || c.id || c.cohortId;
          return String(cId) === String(cohortId) || 
                 cId?.toString() === cohortId || 
                 cohortId?.toString() === String(cId);
        });
        
        if (currentCohort) {
          // Check if proposals exist and is an array
          const proposalsArray = currentCohort.proposals;
          if (proposalsArray && Array.isArray(proposalsArray) && proposalsArray.length > 0) {
            // Filter only approved proposals from assigned students
            const approvedProposals = proposalsArray.filter((p: any) => {
              const status = p.status?.toString() || '';
              return status.toLowerCase() === 'approved';
            });
            
            console.log('📋 Total proposals:', proposalsArray.length);
            console.log('📋 Approved proposals:', approvedProposals.length);
            
            // Get student emails from members data (already fetched)
            const studentEmailMap = new Map();
            if (members && members.students) {
              members.students.forEach((student: any) => {
                const studentId = student.user_id || student.id || student.id;
                const studentName = student.full_name || student.name || `${student.first_name || ''} ${student.last_name || ''}`.trim();
                if (studentId) {
                  studentEmailMap.set(studentId, student.email || '');
                  studentEmailMap.set(studentName.toLowerCase(), student.email || '');
                }
              });
            }
            
            // Extract proposals with student information
            const proposalsWithStudents = approvedProposals.map((proposal: any) => {
              // Find the student who submitted this proposal
              const studentName = proposal.submitted_by || '';
              const student = currentCohort.students?.find((s: any) => {
                const studentFullName = s.full_name || s.name || `${s.first_name || ''} ${s.last_name || ''}`.trim();
                return studentFullName.toLowerCase() === studentName.toLowerCase() ||
                       studentName.toLowerCase().includes(studentFullName.toLowerCase()) ||
                       studentFullName.toLowerCase().includes(studentName.toLowerCase());
              });
              
              // Also check if submitted_by matches user_id (if it's a number)
              const submittedById = typeof proposal.submitted_by_id === 'number' 
                ? proposal.submitted_by_id 
                : typeof proposal.submitted_by === 'number' 
                  ? proposal.submitted_by 
                  : null;
              
              const studentById = submittedById 
                ? currentCohort.students?.find((s: any) => s.user_id === submittedById || s.id === submittedById)
                : null;
              
              // Use student found by ID first, then by name, then fallback to submitted_by string
              const matchedStudent = studentById || student;
              const finalStudentName = matchedStudent?.full_name || matchedStudent?.name ||
                                     (matchedStudent?.first_name && matchedStudent?.last_name 
                                       ? `${matchedStudent.first_name} ${matchedStudent.last_name}`.trim()
                                       : null) ||
                                     studentName || 
                                     'Unknown Student';
              
              // Get email from members data (more reliable source)
              const finalStudentId = matchedStudent?.user_id || matchedStudent?.id || submittedById;
              const finalStudentEmail = finalStudentId 
                ? (studentEmailMap.get(finalStudentId) || matchedStudent?.email || '')
                : (studentEmailMap.get(finalStudentName.toLowerCase()) || matchedStudent?.email || '');
              
              return {
                proposal_id: proposal.proposal_id,
                title: proposal.title,
                abstract: proposal.abstract,
                category: proposal.category,
                subfield: proposal.subfield,
                status: proposal.status,
                document_url: proposal.document_url,
                submitted_by: proposal.submitted_by,
                student_name: finalStudentName,
                student_email: finalStudentEmail,
                student_id: finalStudentId,
              };
            });
            
            console.log('✅ Processed proposals with students:', proposalsWithStudents);
            setStudentProposals(proposalsWithStudents);
          } else {
            console.log('⚠️ No approved proposals found');
            setStudentProposals([]);
          }
        } else {
          console.log('⚠️ Cohort not found');
          setStudentProposals([]);
        }
      } else {
        console.log('⚠️ API response failed or no data:', response);
        setStudentProposals([]);
      }
    } catch (err) {
      console.error('Error fetching student proposals:', err);
      setStudentProposals([]);
    } finally {
      setProposalsLoading(false);
    }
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
        { id: 'progress-reports', label: 'Progress Reports', icon: FileText },
        { id: 'teamReports', label: 'Team Reports', icon: FileText },
        { id: 'progressTasks', label: 'Individual Tasks', icon: ClipboardList },
        { id: 'teamTasks', label: 'Team Tasks', icon: ClipboardList }
      ]
    },
    {
      label: 'Communications',
      tabs: [
        { id: 'my-events', label: 'My Events', icon: Calendar },
        { id: 'my-announcements', label: 'My Announcements', icon: Bell }
      ]
    }
  ];

  const tabs = tabGroups.flatMap(group => group.tabs);

  const handleEventCreation = (success: boolean) => {
    if (success) {
      console.log('Event created successfully');
    }
    setShowEventModal(false);
  };

  const handleAnnouncementCreation = (success: boolean) => {
    if (success) {
      console.log('Announcement created successfully');
    }
    setShowAnnouncementModal(false);
  };

  const handleFeedbackSubmission = (success: boolean) => {
    if (success) {
      console.log('Feedback submitted successfully');
      fetchWeeklyReports();
    }
    setShowFeedbackModal(false);
  };

  const fetchTeams = async () => {
    if (!cohortId) return;
    
    try {
      setTeamsLoading(true);
      
      // Try mentor-specific endpoint first
      let result = null;
      try {
        console.log('🔍 Trying mentor teams endpoint...');
        const response = await apiClient.request('/api/mentor/team', {
          method: 'GET',
          requireAuth: true,
        });
        
        if (response.success && response.data) {
          // Handle mentor response structure
          const nestedData = response.data.data || response.data;
          const teamsArray = Array.isArray(nestedData) 
            ? nestedData 
            : (Array.isArray(nestedData?.data) ? nestedData.data : []);
          
          result = {
            success: true,
            data: {
              teams: teamsArray,
              limit: nestedData?.limit || 10,
              page: nestedData?.page || 1,
              total: nestedData?.total || teamsArray.length,
            }
          };
          console.log('✅ Mentor teams endpoint succeeded');
        }
      } catch (mentorErr: any) {
        console.log('⚠️ Mentor teams endpoint not available, trying supervisor endpoint...');
        // If mentor endpoint doesn't exist or returns 403, try supervisor endpoint
        // (some mentors might have read access to teams)
        try {
          result = await supervisorTeamApi.getTeams();
          console.log('✅ Supervisor teams endpoint succeeded (mentor has access)');
        } catch (supervisorErr: any) {
          // If both fail, check if it's a 403 (permission denied) vs other error
          if (supervisorErr?.message?.includes('403') || supervisorErr?.status === 403) {
            console.warn('⚠️ Mentor does not have permission to view teams (403 Forbidden)');
            console.log('ℹ️ Teams feature will be disabled for this user');
            setTeams([]);
            return; // Exit early - teams are not accessible
          }
          throw supervisorErr; // Re-throw if it's a different error
        }
      }
      
      if (result && result.success && result.data) {
        const cohortIdNum = parseInt(cohortId);
        
        // Filter teams by cohort ID
        const cohortTeams = result.data.teams.filter((team: Team) => {
          if (team.linked_entity?.cohort_id !== undefined) {
            return team.linked_entity.cohort_id === cohortIdNum;
          }
          if (cohort?.name && team.cohort === cohort.name) {
            return true;
          }
          return false;
        });
        
        setTeams(cohortTeams);
      } else {
        setTeams([]);
      }
    } catch (err: any) {
      console.error('❌ Error fetching teams:', err);
      // Handle gracefully - set empty array so page doesn't crash
      setTeams([]);
      
      // Log error details for debugging
      if (err?.message?.includes('403') || err?.status === 403) {
        console.warn('⚠️ Teams access denied (403). Teams feature will show empty state.');
      }
    } finally {
      setTeamsLoading(false);
    }
  };

  const fetchStudentProgressTasks = async () => {
    if (!cohortId) return;

    try {
      setTasksLoading(true);
      const numericCohortId = typeof cohortId === 'string' ? parseInt(cohortId) : cohortId;
      const params = new URLSearchParams();
      if (numericCohortId) params.append('cohort_id', String(numericCohortId));
      const endpoint = `/api/mentor/progress${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await apiClient.request(endpoint, { method: 'GET', requireAuth: true });
      let entities: any[] = [];
      if (res.success && res.data) {
        const d: any = res.data;
        if (Array.isArray(d)) {
          entities = d;
        } else if (Array.isArray(d.entities)) {
          entities = d.entities;
        } else if (Array.isArray(d.data?.entities)) {
          entities = d.data.entities;
        } else if (Array.isArray(d.data)) {
          entities = d.data;
        }
      }
      
      if (Array.isArray(entities)) {
        const flattened = entities.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
        
        // Filter out team tasks - only keep individual tasks
        const individualTasks = flattened.filter((item: any) => {
          const teamRefId = item.team_ref_id ?? item.teamRefId;
          const teamId = item.team_id ?? item.teamId;
          
          const hasTeamRefId = teamRefId != null && 
                               teamRefId !== undefined &&
                               teamRefId !== 0 && 
                               teamRefId !== '' && 
                               !isNaN(Number(teamRefId)) && 
                               Number(teamRefId) > 0;
          
          const hasTeamId = teamId != null && 
                           teamId !== undefined &&
                           teamId !== 0 && 
                           teamId !== '' && 
                           !isNaN(Number(teamId)) && 
                           Number(teamId) > 0;
          
          return !hasTeamRefId && !hasTeamId;
        });
        
        const mapped = individualTasks.map((item: any) => {
          const statusRaw = (item.student_status || '').toString().toLowerCase();
          const status = statusRaw.includes('progress') ? 'in_progress' : (statusRaw.includes('complete') ? 'completed' : 'pending');
          let perf = Number(item.performance) || 0;
          const progress = perf <= 1 ? Math.round(perf * 100) : Math.round(perf);
          const assignedTo = item.assigned_to ? `${item.assigned_to.first_name || ''} ${item.assigned_to.last_name || ''}`.trim() : '';
          return {
            id: String(item.id),
            title: item.phase_name || 'Untitled',
            description: item.phase_name || '',
            verificationStatus: (item.verified_status || 'Pending Verification').toString(),
            priority: 'medium',
            status,
            progress,
            assignedTo,
            type: (item.progress_type || '').toString().toLowerCase() || 'task',
            studentName: item.created_by ? `${item.created_by.first_name || ''} ${item.created_by.last_name || ''}`.trim() : (item.student?.full_name || item.student_name || '-'),
            createdAt: item.created_at,
            updatedAt: item.updated_at,
            team_ref_id: item.team_ref_id,
            team_id: item.team_id
          };
        });
        setProgressTasks(mapped);
      } else {
        setProgressTasks([]);
      }
    } catch (e) {
      setProgressTasks([]);
    } finally {
      setTasksLoading(false);
    }
  };

  const fetchTeamProgressTasks = async () => {
    if (!cohortId) return;

    try {
      setTeamTasksLoading(true);
      const numericCohortId = typeof cohortId === 'string' ? parseInt(cohortId) : cohortId;
      const params = new URLSearchParams();
      if (numericCohortId) params.append('cohort_id', String(numericCohortId));
      const endpoint = `/api/mentor/progress${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await apiClient.request(endpoint, { method: 'GET', requireAuth: true });
      let entities: any[] = [];
      if (res.success && res.data) {
        const d: any = res.data;
        if (Array.isArray(d)) {
          entities = d;
        } else if (Array.isArray(d.entities)) {
          entities = d.entities;
        } else if (Array.isArray(d.data?.entities)) {
          entities = d.data.entities;
        } else if (Array.isArray(d.data)) {
          entities = d.data;
        }
      }
      
      if (Array.isArray(entities)) {
        const flattened = entities.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
        
        // Filter to only include team tasks
        const teamTasks = flattened.filter((item: any) => {
          const teamRefId = item.team_ref_id ?? item.teamRefId;
          const teamId = item.team_id ?? item.teamId;
          
          const hasTeamRefId = teamRefId != null && 
                               teamRefId !== undefined &&
                               teamRefId !== 0 && 
                               teamRefId !== '' && 
                               !isNaN(Number(teamRefId)) && 
                               Number(teamRefId) > 0;
          
          const hasTeamId = teamId != null && 
                           teamId !== undefined &&
                           teamId !== 0 && 
                           teamId !== '' && 
                           !isNaN(Number(teamId)) && 
                           Number(teamId) > 0;
          
          return hasTeamRefId || hasTeamId;
        });
        
        const mapped = teamTasks.map((item: any) => {
          const statusRaw = (item.team_status || item.status || '').toString().toLowerCase();
          const status = statusRaw.includes('progress') ? 'in_progress' : (statusRaw.includes('complete') ? 'completed' : 'pending');
          let perf = Number(item.performance) || 0;
          const progress = perf <= 1 ? Math.round(perf * 100) : Math.round(perf);
          const submitter = item.created_by ? `${item.created_by.first_name || ''} ${item.created_by.last_name || ''}`.trim() : '';
          const submitterRole = Array.isArray(item.members) && item.created_by
            ? (item.members.find((m: any) => String(m.id) === String(item.created_by.id))?.role || '-')
            : '-';
          return {
            id: String(item.id),
            title: item.phase_name || item.title || 'Untitled',
            description: item.description || '',
            verificationStatus: (item.verified_status || 'Pending Verification').toString(),
            status,
            progress,
            assignedTo: submitter || '-',
            role: submitterRole,
            teamName: item.team_name || item.team?.name || '-',
            submittedBy: submitter || '-',
            createdAt: item.created_at,
            updatedAt: item.updated_at
          };
        });
        setTeamTasks(mapped);
      } else {
        setTeamTasks([]);
      }
    } catch (e) {
      setTeamTasks([]);
    } finally {
      setTeamTasksLoading(false);
    }
  };

  const fetchTeamWeeklyReports = async () => {
    try {
      setTeamReportsLoading(true);
      console.log('🔍 Fetching team weekly reports for cohort:', cohortId);
      
      const response = await apiClient.get<any>('/api/supervisor/team/reports', { requireAuth: true });
      
      if (response.success && response.data) {
        let reportsArray: any[] = [];
        
        if ((response.data as any)?.data && Array.isArray((response.data as any).data)) {
          reportsArray = (response.data as any).data;
        } else if (Array.isArray(response.data)) {
          reportsArray = response.data;
        } else if ((response.data as any)?.reports && Array.isArray((response.data as any).reports)) {
          reportsArray = (response.data as any).reports;
        }
        
        if (Array.isArray(reportsArray) && reportsArray.length > 0) {
          // Filter out archived and deleted reports
          const activeReports = reportsArray.filter((report: any) => {
            const isArchived = report.is_archived === true || report.IsArchived === true || report.isArchived === true;
            const isDeleted = report.deleted_at !== null && report.deleted_at !== undefined && report.deleted_at !== '';
            return !isArchived && !isDeleted;
          });
          
          // Transform and filter by cohort
          const transformedReports = activeReports.map((report: any) => {
            let teamName = 'Unknown Team';
            if (report.team && report.team.name) {
              teamName = report.team.name;
            } else if (report.team_info && report.team_info.name) {
              teamName = report.team_info.name;
            } else if (report.team_name) {
              teamName = report.team_name;
            } else if (report.team_id) {
              teamName = `Team ${report.team_id}`;
            }
            
            return {
              id: report.id?.toString() || '',
              team_id: report.team_id || report.team_info_id,
              team_info_id: report.team_info_id || report.team_id,
              team_name: teamName,
              teamName: teamName,
              team: report.team,
              cohort_id: report.cohort_id || report.report_cohort_id,
              cohort_name: report.cohort_name,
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
              submittedAt: report.created_at || report.submitted_at,
              grade: null,
              feedback: null,
              report_id: report.report_id || report.id,
              reportId: report.reportId || report.id,
              student_id: report.student_id,
              student_name: report.student_name,
              ...report
            };
          });
          
          // Filter by cohort if we have cohortId
          let cohortFilteredReports = transformedReports;
          if (cohortId) {
            const cohortIdNum = typeof cohortId === 'string' ? parseInt(cohortId) : cohortId;
            cohortFilteredReports = transformedReports.filter((report: any) => {
              const reportCohortId = report.cohort_id || report.report_cohort_id || report.cohort?.cohort_id;
              const reportCohortIdNum = typeof reportCohortId === 'string' ? parseInt(reportCohortId) : reportCohortId;
              return reportCohortIdNum === cohortIdNum || 
                     reportCohortId?.toString() === cohortId?.toString() ||
                     String(reportCohortId) === String(cohortId);
            });
          }
          
          setTeamReports(cohortFilteredReports);
        } else {
          setTeamReports([]);
        }
      } else {
        setTeamReports([]);
      }
    } catch (error) {
      console.error('❌ Error fetching team weekly reports:', error);
      setTeamReports([]);
    } finally {
      setTeamReportsLoading(false);
    }
  };

  const handleProgressReview = async (report?: any) => {
    const isTeamReport = report && (report.team_id || report.team_info_id || report.teamName);
    
    if (isTeamReport) {
      await fetchTeamWeeklyReports();
    } else {
      await fetchWeeklyReports();
    }
    
    setShowProgressModal(false);
    setSelectedProgressReport(null);
  };

  const handleDownloadReport = async (report: any) => {
    try {
      const reportId = report.id || report.report_id;
      if (!reportId) {
        alert('Report ID not found');
        return;
      }
      // Use mentor endpoint if available, otherwise supervisor endpoint
      const endpoint = `/api/mentor/download/reports/${reportId}`;
      const tokenData = tokenStorage.getTokenData();
      const token = tokenData?.token;
      
      const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000/api';
      const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;
      const fullUrl = `${normalizedBackend}${endpoint}`;
      
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`Failed to download report: ${response.statusText}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${reportId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to download report:', error);
      alert(error instanceof Error ? error.message : 'Failed to download report. Please try again.');
    }
  };

  const handleOpenReport = (report: any) => {
    const reportId = report.id || report.report_id || report.reportId;
    if (!reportId) {
      alert('Report ID not found');
      return;
    }
    setSelectedDocumentReportId(reportId);
    setSelectedDocumentUrl(report.document_url || null);
    setShowDocumentViewer(true);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["mentor"]}>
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
      <ProtectedRoute allowedRoles={["mentor"]}>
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
    <ProtectedRoute allowedRoles={["mentor"]}>
      <ProfileCompletionGuard>
        <DashboardLayout>
          <div className="space-y-8 p-6 bg-gradient-to-br from-gray-50 via-white to-gray-50 min-h-screen">
            {/* Header */}
            <div style={{ background: '#0c1e74' }} className="rounded-2xl shadow-xl border-0 p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <UserCheck className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">{cohort.name}</h1>
                  </div>
                  <p className="text-white/90 text-lg mt-2 max-w-2xl">{cohort.description}</p>
                  <div className="flex items-center space-x-6 mt-4 text-sm text-white/90">
                    <div className="flex items-center space-x-2">
                      <Calendar size={16} />
                      <span>Start: {new Date(cohort.start_date).toLocaleDateString()}</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center space-x-2">
                      <Calendar size={16} />
                      <span>End: {new Date(cohort.end_date).toLocaleDateString()}</span>
                    </div>
                    <span>•</span>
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
                      <Users2 size={16} />
                      <span>{teams.length} Teams</span>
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
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Assigned Students</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{assignedStudents.length}</p>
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
              <div 
                className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer"
                onClick={() => setShowStudentProposalsModal(true)}
              >
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <FileText className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">View Students Reports</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {proposalsLoading ? '...' : studentProposals.length}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">Approved Proposals</p>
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
                                  ? 'border-blue-500 text-blue-600 bg-blue-50 font-bold'
                                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              <Icon size={16} />
                              <span>{tab.label}</span>
                              {activeTab === tab.id && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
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
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">My Students Progress</h3>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Overall Progress</span>
                            <span className="text-sm font-medium text-gray-900">{Math.round(assignedStudents.reduce((acc, s) => acc + s.progress, 0) / assignedStudents.length)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${Math.round(assignedStudents.reduce((acc, s) => acc + s.progress, 0) / assignedStudents.length)}%` }}></div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Active Students:</span>
                              <span className="ml-2 font-medium">{assignedStudents.length}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Pending Feedback:</span>
                              <span className="ml-2 font-medium">{progressReports.filter(r => r.needsFeedback).length}</span>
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
                            <span className="text-sm text-gray-600">Team meeting scheduled</span>
                            <span className="text-xs text-gray-400">1 day ago</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">New announcement posted</span>
                            <span className="text-xs text-gray-400">2 days ago</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Members Tab */}
                {activeTab === 'members' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Cohort Members</h3>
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
                          {(() => {
                            const searchLower = searchTerm.toLowerCase();
                            const filterMembers = (memberList: any[], role: string) => {
                              return memberList.filter((member: any) => {
                                if (filterStatus !== 'all' && filterStatus !== role) {
                                  return false;
                                }
                                if (searchTerm && !(
                                  member.name?.toLowerCase().includes(searchLower) ||
                                  member.email?.toLowerCase().includes(searchLower)
                                )) {
                                  return false;
                                }
                                return true;
                              });
                            };

                            const filteredSupervisors = filterMembers(members.supervisors, 'supervisor');
                            const filteredMentors = filterMembers(members.mentors, 'mentor');
                            const filteredStudents = filterMembers(members.students, 'student');

                            if (filteredSupervisors.length === 0 && filteredMentors.length === 0 && filteredStudents.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                    No members found matching your search criteria.
                                  </td>
                                </tr>
                              );
                            }

                            return (
                              <>
                                {filteredSupervisors.map((supervisor: any, index: number) => (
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
                                      {supervisor.email ? (
                                        <a 
                                          href={`mailto:${supervisor.email}`}
                                          className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          {supervisor.email}
                                        </a>
                                      ) : (
                                        'N/A'
                                      )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                                        supervisor.status === 'active'
                                          ? 'bg-green-100 text-green-800 border-green-200'
                                          : 'bg-gray-100 text-gray-800 border-gray-200'
                                      }`}>
                                        {supervisor.status === 'active' ? 'Active' : 'Inactive'}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                      <div className="flex items-center justify-end">
                                        <Buttons 
                                          onClick={() => {
                                            setSelectedMember({
                                              ...supervisor,
                                              role: 'Supervisor'
                                            });
                                            setShowMemberDetailsModal(true);
                                          }}
                                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                          title="View Details"
                                        >
                                          <Eye size={20} />
                                        </Buttons>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                                {filteredMentors.map((mentor: any, index: number) => (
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
                                      {mentor.email ? (
                                        <a 
                                          href={`mailto:${mentor.email}`}
                                          className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          {mentor.email}
                                        </a>
                                      ) : (
                                        'N/A'
                                      )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                                        mentor.status === 'active'
                                          ? 'bg-green-100 text-green-800 border-green-200'
                                          : 'bg-gray-100 text-gray-800 border-gray-200'
                                      }`}>
                                        {mentor.status === 'active' ? 'Active' : 'Inactive'}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                      <div className="flex items-center justify-end">
                                        <Buttons 
                                          onClick={() => {
                                            setSelectedMember({
                                              ...mentor,
                                              role: 'Mentor'
                                            });
                                            setShowMemberDetailsModal(true);
                                          }}
                                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                          title="View Details"
                                        >
                                          <Eye size={20} />
                                        </Buttons>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                                {filteredStudents.map((student: any, index: number) => (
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
                                      {student.email ? (
                                        <a 
                                          href={`mailto:${student.email}`}
                                          className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          {student.email}
                                        </a>
                                      ) : (
                                        'N/A'
                                      )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                                        student.status === 'active'
                                          ? 'bg-green-100 text-green-800 border-green-200'
                                          : 'bg-gray-100 text-gray-800 border-gray-200'
                                      }`}>
                                        {student.status === 'active' ? 'Active' : 'Inactive'}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                      <div className="flex items-center justify-end">
                                        <Buttons 
                                          onClick={() => {
                                            setSelectedMember({
                                              ...student,
                                              role: 'Student'
                                            });
                                            setShowMemberDetailsModal(true);
                                          }}
                                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                          title="View Details"
                                        >
                                          <Eye size={20} />
                                        </Buttons>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </>
                            );
                          })()}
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
                        <h4 className="text-lg font-semibold text-gray-900 mb-2">No Teams Available</h4>
                        <p className="text-gray-500 mb-4">
                          This cohort doesn't have any teams yet, or you don't have permission to view teams.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {teams.map((team) => {
                          const memberNames = team.members
                            .map((member) => `${member.first_name} ${member.last_name}`)
                            .join(', ');
                          const linkedEntityName = team.linked_entity?.entity_name || 'N/A';
                          
                          return (
                            <div key={team.team_id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-semibold text-gray-900">{team.name}</h4>
                                <div className="flex space-x-2">
                                  <Buttons variant="outlined" size="small">
                                    <Eye size={14} />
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
                {activeTab === 'progress-reports' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Individual Progress Reports</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchWeeklyReports}>
                          <RefreshCw size={16} className="mr-2" />
                          Refresh
                        </Buttons>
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {progressReports.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center">
                                  <FileText className="h-12 w-12 text-gray-400 mb-4" />
                                  <h4 className="text-lg font-semibold text-gray-700 mb-2">No Individual Progress Reports Yet</h4>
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
                                {report.title}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  report.status?.toLowerCase() === 'submitted' || report.status?.toLowerCase() === 'pending verification'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : report.status?.toLowerCase() === 'approved'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {report.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(report.submittedAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2 items-center">
                                  <Buttons variant="outlined" size="small" onClick={() => {
                                    setSelectedProgressReport(report);
                                    setShowProgressModal(true);
                                  }} title="View & Give Feedback">
                                    <Eye size={14} />
                                  </Buttons>
                                  {report.document_url && typeof report.document_url === 'string' && report.document_url.trim() && (
                                    <>
                                      <Buttons 
                                        variant="outlined" 
                                        size="small" 
                                        onClick={() => handleOpenReport(report)}
                                        title="Open Document"
                                        className="text-blue-600 hover:text-blue-700 border-blue-300 hover:border-blue-400"
                                      >
                                        <ExternalLink size={14} />
                                      </Buttons>
                                      <Buttons 
                                        variant="outlined" 
                                        size="small" 
                                        onClick={() => handleDownloadReport(report)}
                                        title="Download Document"
                                        className="text-blue-600 hover:text-blue-700 border-blue-300 hover:border-blue-400"
                                      >
                                        <Download size={14} />
                                      </Buttons>
                                    </>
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

                {/* Team Reports Tab */}
                {activeTab === 'teamReports' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Team Progress Reports</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchTeamWeeklyReports} disabled={teamReportsLoading}>
                          <RefreshCw size={16} className={`mr-2 ${teamReportsLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {teamReports.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center">
                                  <FileText className="h-12 w-12 text-gray-400 mb-4" />
                                  <h4 className="text-lg font-semibold text-gray-700 mb-2">No Team Progress Reports Yet</h4>
                                  <p className="text-sm text-gray-500">No team reports have been submitted in this cohort.</p>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            teamReports.map((report) => (
                              <tr key={report.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{report.teamName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.title}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    report.status?.toLowerCase() === 'submitted' || report.status?.toLowerCase() === 'pending verification'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : report.status?.toLowerCase() === 'approved'
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    {report.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(report.submittedAt).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <div className="flex space-x-2 items-center">
                                    <Buttons variant="outlined" size="small" onClick={() => {
                                      setSelectedProgressReport(report);
                                      setShowProgressModal(true);
                                    }} title="View & Give Feedback">
                                      <Eye size={14} />
                                    </Buttons>
                                    {report.document_url && typeof report.document_url === 'string' && report.document_url.trim() && (
                                      <>
                                        <Buttons 
                                          variant="outlined" 
                                          size="small" 
                                          onClick={() => handleOpenReport(report)}
                                          title="Open Document"
                                          className="text-blue-600 hover:text-blue-700 border-blue-300 hover:border-blue-400"
                                        >
                                          <ExternalLink size={14} />
                                        </Buttons>
                                        <Buttons 
                                          variant="outlined" 
                                          size="small" 
                                          onClick={() => handleDownloadReport(report)}
                                          title="Download Document"
                                          className="text-blue-600 hover:text-blue-700 border-blue-300 hover:border-blue-400"
                                        >
                                          <Download size={14} />
                                        </Buttons>
                                      </>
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

                {/* Individual Tasks Tab */}
                {activeTab === 'progressTasks' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Individual Progress Tasks (Created by Students)</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchStudentProgressTasks} disabled={tasksLoading}>
                          <RefreshCw size={16} className={`mr-2 ${tasksLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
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
                      {tasksLoading ? (
                        <div className="flex items-center justify-center py-12">
                          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-100 border-t-blue-600"></div>
                          <span className="ml-3 text-gray-600">Loading tasks...</span>
                        </div>
                      ) : (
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
                            {progressTasks.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="px-6 py-12 text-center">
                                  <div className="flex flex-col items-center">
                                    <ClipboardList className="h-12 w-12 text-gray-400 mb-4" />
                                    <h4 className="text-lg font-semibold text-gray-700 mb-2">No Individual Progress Tasks Yet</h4>
                                    <p className="text-sm text-gray-500">No student-created tasks have been recorded in this cohort.</p>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              progressTasks.map((task: any) => (
                                <tr key={task.id}>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.title}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.studentName || '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                      task.status === 'completed'
                                        ? 'bg-green-100 text-green-800'
                                        : task.status === 'in_progress'
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : 'bg-gray-100 text-gray-800'
                                    }`}>
                                      {task.status}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{typeof task.progress === 'number' ? `${task.progress}%` : '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.verificationStatus || '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <Buttons variant="outlined" size="small" title="View Task">
                                      <Eye size={14} />
                                    </Buttons>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                )}

                {/* Team Tasks Tab */}
                {activeTab === 'teamTasks' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Team Tasks (Submitted by Team Members)</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchTeamProgressTasks} disabled={teamTasksLoading}>
                          <RefreshCw size={16} className={`mr-2 ${teamTasksLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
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
                      {teamTasksLoading ? (
                        <div className="flex items-center justify-center py-12">
                          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-100 border-t-blue-600"></div>
                          <span className="ml-3 text-gray-600">Loading team tasks...</span>
                        </div>
                      ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verification</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {teamTasks.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="px-6 py-12 text-center">
                                  <div className="flex flex-col items-center">
                                    <ClipboardList className="h-12 w-12 text-gray-400 mb-4" />
                                    <h4 className="text-lg font-semibold text-gray-700 mb-2">No Team Tasks Yet</h4>
                                    <p className="text-sm text-gray-500">No team-submitted tasks have been recorded in this cohort.</p>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              teamTasks.map((task) => (
                                <tr key={task.id}>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.title}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.teamName || '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                      task.status === 'completed'
                                        ? 'bg-green-100 text-green-800'
                                        : task.status === 'in_progress'
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : 'bg-gray-100 text-gray-800'
                                    }`}>
                                      {task.status}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{typeof task.progress === 'number' ? `${task.progress}%` : '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.assignedTo || '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.verificationStatus || '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <Buttons variant="outlined" size="small" title="View Task">
                                      <Eye size={14} />
                                    </Buttons>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                )}

                {/* My Events Tab */}
                {activeTab === 'my-events' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">My Events</h3>
                      <Buttons onClick={() => setShowEventModal(true)}>
                        <Plus size={16} className="mr-2" />
                        Create Event
                      </Buttons>
                    </div>

                    <div className="space-y-4">
                      {mentorEvents.map((event) => (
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

                {/* My Announcements Tab */}
                {activeTab === 'my-announcements' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">My Announcements</h3>
                      <Buttons onClick={() => setShowAnnouncementModal(true)}>
                        <Plus size={16} className="mr-2" />
                        Create Announcement
                      </Buttons>
                    </div>

                    <div className="space-y-4">
                      {mentorAnnouncements.map((announcement) => (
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
          {showEventModal && (
            <MentorEventCreationModal
              cohortId={cohortId}
              assignedStudents={assignedStudents}
              assignedTeams={assignedTeams}
              onClose={() => setShowEventModal(false)}
              onComplete={handleEventCreation}
            />
          )}

          {showAnnouncementModal && (
            <MentorAnnouncementModal
              cohortId={cohortId}
              assignedStudents={assignedStudents}
              assignedTeams={assignedTeams}
              onClose={() => setShowAnnouncementModal(false)}
              onComplete={handleAnnouncementCreation}
            />
          )}

          {showProgressModal && selectedProgressReport && (
            <MentorProgressReviewModal
              report={selectedProgressReport}
              onClose={() => {
                setShowProgressModal(false);
                setSelectedProgressReport(null);
              }}
              onReviewed={handleProgressReview}
              onOpenDocument={(reportId: number | string, documentUrl?: string) => {
                setSelectedDocumentReportId(reportId);
                setSelectedDocumentUrl(documentUrl || null);
                setShowDocumentViewer(true);
              }}
            />
          )}

          {/* Document Viewer Modal */}
          {showDocumentViewer && selectedDocumentReportId !== null && (
            <DocumentViewerModal
              reportId={selectedDocumentReportId}
              documentUrl={selectedDocumentUrl || undefined}
              fileName={selectedDocumentUrl ? selectedDocumentUrl.split('/').pop() : undefined}
              onClose={() => {
                setShowDocumentViewer(false);
                setSelectedDocumentReportId(null);
                setSelectedDocumentUrl(null);
              }}
            />
          )}

          {showFeedbackModal && progressReports.length > 0 && (
            <MentorFeedbackModal
              report={progressReports[0]}
              onClose={() => setShowFeedbackModal(false)}
              onComplete={handleFeedbackSubmission}
            />
          )}

          {/* Student Proposals Modal */}
          {showStudentProposalsModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Student Proposals</h3>
                  <button
                    onClick={() => setShowStudentProposalsModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                  {proposalsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <RefreshCw className="h-8 w-8 text-gray-400 animate-spin" />
                      <span className="ml-3 text-gray-600">Loading proposals...</span>
                    </div>
                  ) : studentProposals.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No approved proposals found for your assigned students in this cohort.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {studentProposals.map((proposal) => (
                        <div
                          key={proposal.proposal_id}
                          className="bg-gray-50 rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="text-lg font-semibold text-gray-900">{proposal.title}</h4>
                                <span className={`px-2 py-1 text-xs font-medium rounded ${
                                  proposal.status === 'Approved' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {proposal.status}
                                </span>
                              </div>
                              <div className="space-y-1 text-sm text-gray-600 mb-3">
                                <p><strong>Student:</strong> {proposal.student_name}</p>
                                {proposal.student_email && (
                                  <p><strong>Email:</strong> {proposal.student_email}</p>
                                )}
                                <p><strong>Category:</strong> {proposal.category}</p>
                                {proposal.subfield && (
                                  <p><strong>Subfield:</strong> {proposal.subfield}</p>
                                )}
                              </div>
                              {proposal.abstract && (
                                <p className="text-sm text-gray-700 mb-3 line-clamp-2">{proposal.abstract}</p>
                              )}
                              {proposal.document_url && (
                                <div className="flex items-center gap-2 mt-3">
                                  <Buttons
                                    onClick={() => {
                                      setSelectedProposalId(proposal.proposal_id);
                                      setSelectedProposalDocumentUrl(proposal.document_url);
                                      setShowProposalDocumentViewer(true);
                                    }}
                                    variant="outlined"
                                    size="small"
                                    className="inline-flex items-center text-sm px-3 py-1.5"
                                  >
                                    <Eye size={16} className="mr-1.5" />
                                    Open Document
                                  </Buttons>
                                  <Buttons
                                    onClick={async () => {
                                      try {
                                        const tokenData = tokenStorage.getTokenData();
                                        const token = tokenData?.token;
                                        const sessionId = tokenStorage.getSessionId?.();
                                        
                                        // Use mentor-specific API endpoint
                                        const downloadUrl = `/api/mentor/download/proposal/${proposal.proposal_id}`;
                                        
                                        const headers: Record<string, string> = {};
                                        if (token) {
                                          headers['Authorization'] = `Bearer ${token}`;
                                        }
                                        if (sessionId) {
                                          headers['X-Session-ID'] = sessionId;
                                        }
                                        
                                        const response = await fetch(downloadUrl, {
                                          method: 'GET',
                                          headers,
                                          credentials: 'include',
                                        });
                                        
                                        if (!response.ok) {
                                          throw new Error(`Failed to download: ${response.statusText}`);
                                        }
                                        
                                        const blob = await response.blob();
                                        const url = window.URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = url;
                                        
                                        // Get filename from Content-Disposition header or use default
                                        const contentDisposition = response.headers.get('Content-Disposition');
                                        let filename = `proposal_${proposal.proposal_id}.pdf`;
                                        if (contentDisposition) {
                                          const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
                                          if (filenameMatch && filenameMatch[1]) {
                                            filename = filenameMatch[1].replace(/['"]/g, '');
                                          }
                                        }
                                        
                                        a.download = filename;
                                        document.body.appendChild(a);
                                        a.click();
                                        window.URL.revokeObjectURL(url);
                                        document.body.removeChild(a);
                                        
                                        setToast({ message: 'Proposal downloaded successfully', type: 'success' });
                                        setTimeout(() => setToast(null), 3000);
                                      } catch (error) {
                                        console.error('Error downloading proposal:', error);
                                        setToast({ message: 'Failed to download proposal', type: 'error' });
                                        setTimeout(() => setToast(null), 3000);
                                      }
                                    }}
                                    variant="outlined"
                                    size="small"
                                    className="inline-flex items-center text-sm px-3 py-1.5"
                                  >
                                    <Download size={16} className="mr-1.5" />
                                    Download
                                  </Buttons>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Showing {studentProposals.length} approved proposal{studentProposals.length !== 1 ? 's' : ''} from your assigned students
                  </p>
                  <Buttons
                    onClick={() => setShowStudentProposalsModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </Buttons>
                </div>
              </div>
            </div>
          )}

          {/* Proposal Document Viewer Modal */}
          {showProposalDocumentViewer && selectedProposalId !== null && (
            <ProposalDocumentViewerModal
              proposalId={selectedProposalId}
              documentUrl={selectedProposalDocumentUrl || undefined}
              fileName={selectedProposalDocumentUrl ? selectedProposalDocumentUrl.split('/').pop() : undefined}
              onClose={() => {
                setShowProposalDocumentViewer(false);
                setSelectedProposalId(null);
                setSelectedProposalDocumentUrl(null);
              }}
            />
          )}

          {/* Cohort Member Details Modal */}
          {showMemberDetailsModal && selectedMember && (
            <CohortMemberDetailsModal
              member={selectedMember}
              onClose={() => {
                setShowMemberDetailsModal(false);
                setSelectedMember(null);
              }}
            />
          )}

          {/* Toast Notification */}
          {toast && (
            <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
              toast.type === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-800' 
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              <div className="flex items-center">
                {toast.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 mr-2 text-red-600" />
                )}
                <span className="text-sm font-medium">{toast.message}</span>
              </div>
            </div>
          )}
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}
