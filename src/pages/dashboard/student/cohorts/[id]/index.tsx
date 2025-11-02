import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../../components/guards/ProfileCompletionGuard';
import { fetchStudentCohortsByID } from '../../../../../lib/api/cohorts';
import { CohortAPI } from '../../../../../lib/api/cohorts';
import { studentWeeklyReportApi } from '../../../../../lib/api/reports';
import { mentorFeedbackApi } from '../../../../../lib/api/mentorFeedback';
import { 
  Users, 
  Calendar, 
  FileText, 
  BarChart3, 
  Plus, 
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
  CheckCircle,
  Clock,
  AlertCircle,
  BookOpen,
  Award,
  Send,
  MoreVertical,
  Archive,
  ArchiveRestore,
  Trash2,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { Buttons } from '../../../../../components/buttons/index';
import { studentProgressItemApi } from '../../../../../lib/api/progress-entity-item';
import { studentTeamProgressItemApi } from '../../../../../lib/api/progress-entity-item';
import { studentTeamApi } from '../../../../../lib/api/teams';
import { useAuth } from '../../../../../context/AuthContext';

// Import modal components
import StudentProgressSubmissionModal from '../../../../../components/modals/student/StudentProgressSubmissionModal';
import StudentTaskViewModal from '../../../../../components/modals/student/StudentTaskViewModal';
import StudentTaskUpdateModal from '../../../../../components/modals/student/StudentTaskUpdateModal';
import StudentTeamTaskUpdateModal from '../../../../../components/modals/student/StudentTeamTaskUpdateModal';
import StudentFeedbackViewModal from '../../../../../components/modals/student/StudentFeedbackViewModal';
import StudentProgressTaskSubmissionModal from '../../../../../components/modals/student/StudentProgressTaskSubmissionModal';
import StudentTeamTaskSubmissionModal from '../../../../../components/modals/student/StudentTeamTaskSubmissionModal';
import StudentTeamReportSubmissionModal from '../../../../../components/modals/student/StudentTeamReportSubmissionModal';
import DocumentViewerModal from '../../../../../components/modals/student/DocumentViewerModal';
import StudentWeeklyReportDetailsModal from '../../../../../components/modals/student/StudentWeeklyReportDetailsModal';

interface StudentCohortDetailsPageProps {}

export default function StudentCohortDetailsPage({}: StudentCohortDetailsPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const cohortId = id as string;

  // State management
  const [cohort, setCohort] = useState<CohortAPI | null>(null);
  const [members, setMembers] = useState<any>({ supervisors: [], students: [], mentors: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedGroup, setExpandedGroup] = useState<string | null>('Overview'); // Track which group is expanded
  const [searchTerm, setSearchTerm] = useState('');

  // Handle group toggle and set active tab
  const handleGroupClick = (groupLabel: string, groupTabs: any[]) => {
    if (expandedGroup === groupLabel) {
      setExpandedGroup(null); // Collapse if already expanded
    } else {
      setExpandedGroup(groupLabel); // Expand the clicked group
      // If active tab is not in this group, set to first tab of this group
      const tabIdsInGroup = groupTabs.map(tab => tab.id);
      if (!tabIdsInGroup.includes(activeTab)) {
        setActiveTab(groupTabs[0].id);
      }
    }
  };

  // Modal states
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [progressReportToEdit, setProgressReportToEdit] = useState<number | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showTaskUpdateModal, setShowTaskUpdateModal] = useState(false);
  const [showTeamTaskUpdateModal, setShowTeamTaskUpdateModal] = useState(false);
  const [taskToUpdate, setTaskToUpdate] = useState<Task | null>(null);
  const [teamTaskToUpdate, setTeamTaskToUpdate] = useState<Task | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showTeamTaskModal, setShowTeamTaskModal] = useState(false);
  const [showTeamReportModal, setShowTeamReportModal] = useState(false);
  const [teamReportToEdit, setTeamReportToEdit] = useState<number | null>(null);
  const [teamReports, setTeamReports] = useState<any[]>([]);
  const [teamReportsLoading, setTeamReportsLoading] = useState(false);
  const [teamOverallProgress, setTeamOverallProgress] = useState<number>(0);
  const [myTeams, setMyTeams] = useState<{ team_id: number; name: string; members?: { user_id: number; role: string }[] }[]>([]);
  const { user } = useAuth();

  // Mock data for student-specific information
  const [assignedMentors, setAssignedMentors] = useState([
    {
      id: '1',
      name: 'Dr. Sarah Chen',
      email: 'sarah.chen@university.edu',
      specialization: 'Computer Science',
      department: 'Engineering',
      experience: '5 years',
      lastContact: '2024-02-10',
      status: 'active'
    }
  ]);

  const [teamMembers, setTeamMembers] = useState([
    {
      id: '1',
      name: 'Alice Johnson',
      email: 'alice.johnson@student.edu',
      role: 'Team Lead',
      specialization: 'Computer Science',
      yearOfStudy: '3rd Year',
      progress: 75
    },
    {
      id: '2',
      name: 'Bob Smith',
      email: 'bob.smith@student.edu',
      role: 'Developer',
      specialization: 'Data Science',
      yearOfStudy: '2nd Year',
      progress: 60
    }
  ]);

  type Task = {
    id: string;
    title: string;
    description: string;
    verificationStatus: string;
    priority: string;
    status: string;
    progress: number;
    assignedTo: string;
    type: string;
    teamId?: number;
    assignedToId?: number;
  };

  const [tasks, setTasks] = useState<Task[]>([
    
  ]);
  const [overallProgress, setOverallProgress] = useState<number>(0);
  const [teamTasks, setTeamTasks] = useState<Task[]>([]);

  const [announcements, setAnnouncements] = useState([
    {
      id: '1',
      title: 'Important: Project Deadline Extension',
      content: 'The project deadline has been extended by one week due to technical issues.',
      author: 'Dr. Sarah Johnson (Supervisor)',
      createdAt: '2024-02-10',
      priority: 'high',
      type: 'supervisor'
    },
    {
      id: '2',
      title: 'Weekly Meeting Schedule',
      content: 'Please note that our weekly meetings will now be held on Tuesdays at 10 AM.',
      author: 'Dr. Sarah Chen (Mentor)',
      createdAt: '2024-02-08',
      priority: 'medium',
      type: 'mentor'
    },
    {
      id: '3',
      title: 'Code Submission Guidelines',
      content: 'Please ensure all code submissions follow the established coding standards.',
      author: 'Dr. Sarah Chen (Mentor)',
      createdAt: '2024-02-14',
      priority: 'high',
      type: 'mentor'
    }
  ]);

  const [events, setEvents] = useState([
    {
      id: '1',
      title: 'Weekly Progress Review',
      date: '2024-02-15',
      time: '10:00 AM',
      type: 'meeting',
      location: 'Room 101',
      attendees: 12,
      status: 'upcoming',
      createdBy: 'supervisor'
    },
    {
      id: '2',
      title: 'Team Meeting',
      date: '2024-02-18',
      time: '2:00 PM',
      type: 'meeting',
      location: 'Online',
      attendees: 3,
      status: 'upcoming',
      createdBy: 'mentor'
    },
    {
      id: '3',
      title: 'Project Presentation',
      date: '2024-02-22',
      time: '3:00 PM',
      type: 'presentation',
      location: 'Auditorium A',
      attendees: 15,
      status: 'upcoming',
      createdBy: 'supervisor'
    }
  ]);

  const [progressReports, setProgressReports] = useState<any[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  const [mentorFeedback, setMentorFeedback] = useState<any[]>([]);
  const [mentorFeedbackLoading, setMentorFeedbackLoading] = useState(false);

  const [showStudentTaskCreateModal, setShowStudentTaskCreateModal] = useState(false);
  const [showWeeklyReportDetails, setShowWeeklyReportDetails] = useState(false);
  const [selectedWeeklyReportId, setSelectedWeeklyReportId] = useState<number | null>(null);
  const [selectedWeeklyReportType, setSelectedWeeklyReportType] = useState<'individual' | 'team' | undefined>(undefined);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocumentReportId, setSelectedDocumentReportId] = useState<number | null>(null);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(null);
  
  // Progress item management states
  const [showManageProgressItemModal, setShowManageProgressItemModal] = useState(false);
  const [manageProgressItemAction, setManageProgressItemAction] = useState<'archive' | 'unarchive' | 'delete' | null>(null);
  const [selectedProgressItemIds, setSelectedProgressItemIds] = useState<(number | string)[]>([]);
  const [manageProgressItemType, setManageProgressItemType] = useState<'individual' | 'team'>('individual');
  const [managingProgressItem, setManagingProgressItem] = useState(false);
  const [openProgressItemDropdownId, setOpenProgressItemDropdownId] = useState<string | number | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (cohortId) {
      fetchCohortData();
      fetchWeeklyReports();
      fetchTeamReports();
      // Don't call fetchMentorFeedback here - wait for user to be available
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cohortId]);

  // Fetch mentor feedback when user is available (backend uses authenticated user from token)
  useEffect(() => {
    if (cohortId && user) {
      fetchMentorFeedback();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cohortId, user]);

  // Auto-expand group when active tab changes
  useEffect(() => {
    const activeGroup = tabGroups.find(group => 
      group.tabs.some(tab => tab.id === activeTab)
    );
    if (activeGroup && expandedGroup !== activeGroup.label) {
      setExpandedGroup(activeGroup.label);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const numericCohortId = (cohort?.cohort_id) ? cohort.cohort_id : (parseInt(cohortId || '0') || undefined);
        const res = await studentProgressItemApi.getProgressEntitiesWithItems({ cohort_id: numericCohortId });
        if (res.success && Array.isArray(res.data)) {
          // Flatten items from entities
          const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
          // Filter out team tasks - only keep individual tasks (tasks without team_ref_id or team_id)
          const individualTasks = flattened.filter((item: any) => {
            // Exclude tasks that have team references
            const hasTeamRef = item.team_ref_id || item.team_id || item.teamId || item.team?.id;
            return !hasTeamRef;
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
            } as Task;
          });
          console.log(`✅ Student: Filtered ${mapped.length} individual tasks (excluded ${flattened.length - individualTasks.length} team tasks)`);
          setTasks(mapped);
          const avg = mapped.length ? Math.round(mapped.reduce((sum, t) => sum + (t.progress || 0), 0) / mapped.length) : 0;
          setOverallProgress(avg);
        }
      } catch (e) {
        console.error('Failed to load student tasks', e);
      }
    };
    loadTasks();
  }, [cohortId, cohort?.cohort_id]);

  useEffect(() => {
    const loadTeamTasks = async () => {
      try {
        const numericCohortId = (cohort?.cohort_id) ? cohort.cohort_id : (parseInt(cohortId || '0') || undefined);
        // First try without cohort filter (some backends expect path param, not query)
        let res = await studentTeamProgressItemApi.getTeamProgressEntities();
        if ((!res.success || !Array.isArray(res.data) || res.data.length === 0) && numericCohortId) {
          res = await studentTeamProgressItemApi.getTeamProgressEntities({ cohort_id: numericCohortId });
        }
        if (res.success && Array.isArray(res.data)) {
          const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
          // Filter to only include team tasks (tasks with team_ref_id or team_id)
          const teamTasks = flattened.filter((item: any) => {
            // Only include tasks that have team references
            const hasTeamRef = item.team_ref_id || item.team_id || item.teamId || item.team?.id || item.TeamDetails;
            return hasTeamRef;
          });
          
          const mapped: Task[] = teamTasks.map((item: any) => {
            const statusRaw = (item.student_status || '').toString().toLowerCase();
            const status = statusRaw.includes('progress') ? 'in_progress' : (statusRaw.includes('complete') ? 'completed' : 'pending');
            const perf = Number(item.performance) || 0;
            const progress = perf <= 1 ? Math.round(perf * 100) : Math.round(perf);
            const assignedTo = item.assigned_to ? `${item.assigned_to.first_name || ''} ${item.assigned_to.last_name || ''}`.trim() : '';
            const teamName = item.team_name || (item.team_id ? `Team ${item.team_id}` : 'Team');
            return {
              id: String(item.id),
              title: item.phase_name || teamName,
              description: item.phase_name || teamName,
              verificationStatus: (item.verified_status || 'Pending Verification').toString(),
              priority: 'medium',
              status,
              progress,
              assignedTo,
              type: (item.progress_type || '').toString().toLowerCase() || 'task',
              teamId: item.team_id,
              assignedToId: item.assigned_to?.id || item.assigned_to?.user_id,
            } as Task;
          });
          console.log(`✅ Student: Filtered ${mapped.length} team tasks (excluded ${flattened.length - teamTasks.length} individual tasks)`);
          setTeamTasks(mapped);
          const avgTeam = mapped.length ? Math.round(mapped.reduce((sum, t) => sum + (t.progress || 0), 0) / mapped.length) : 0;
          setTeamOverallProgress(avgTeam);
        }
      } catch (e) {
        console.error('Failed to load team tasks', e);
      }
    };
    loadTeamTasks();
  }, [cohortId, cohort?.cohort_id]);

  // Close progress item dropdown when clicking outside
  useEffect(() => {
    if (!openProgressItemDropdownId) return;
    
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Don't close if clicking inside the dropdown menu or the dropdown button
      if (!target.closest('.dropdown-menu-container') && !target.closest('.dropdown-trigger-button')) {
        setOpenProgressItemDropdownId(null);
      }
    };
    
    // Use a small delay to avoid closing immediately on click
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 100);
    
    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openProgressItemDropdownId]);

  // Auto-hide toast after 5 seconds
  useEffect(() => {
    if (toast) {
      const timeoutId = setTimeout(() => {
        setToast(null);
      }, 5000);
      return () => clearTimeout(timeoutId);
    }
  }, [toast]);

  useEffect(() => {
    const loadMyTeams = async () => {
      try {
        const res = await studentTeamApi.getTeams();
        if (res.success) setMyTeams(res.data || []);
      } catch (e) {
        console.error('Failed to load my teams', e);
      }
    };
    loadMyTeams();
  }, []);

  const isTeamLeader = (teamId?: number) => {
    if (!teamId) return false;
    const meId = user?.user_id ? Number(user.user_id) : undefined;
    const team = myTeams.find(t => t.team_id === teamId);
    if (!team || !meId || !Array.isArray(team.members)) return false;
    const entry = team.members.find(m => Number(m.user_id) === meId);
    return entry ? entry.role.toLowerCase() === 'teamleader' : false;
  };

  // Fetch team weekly reports
  const fetchTeamReports = async () => {
    try {
      setTeamReportsLoading(true);
      console.log('📡 Fetching team weekly reports...');
      const response = await studentWeeklyReportApi.getTeamWeeklyReports();
      
      console.log('📥 Team weekly reports API response:', response);
      
      if (response.success && response.data) {
        let reportsArray: any[] = [];
        
        console.log('📊 Processing team reports response:', response);
        console.log('📊 response.data:', response.data);
        console.log('📊 response.data type:', typeof response.data);
        console.log('📊 response.data is array?:', Array.isArray(response.data));
        
        // getTeamWeeklyReports() should already extract the array from response.data.data
        // So response.data should be the array directly, or it might still be nested
        if (Array.isArray(response.data)) {
          reportsArray = response.data;
          console.log('✅ Found reports as direct array, count:', reportsArray.length);
        } else if ((response.data as any).data) {
          const nestedData = (response.data as any).data;
          console.log('📦 Found nested data.data:', nestedData);
          console.log('📦 nestedData type:', typeof nestedData);
          console.log('📦 nestedData is array?:', Array.isArray(nestedData));
          
          if (Array.isArray(nestedData)) {
            reportsArray = nestedData;
            console.log('✅ Found reports at response.data.data (array), count:', reportsArray.length);
          } else if (nestedData && typeof nestedData === 'object' && Array.isArray(nestedData.data)) {
            reportsArray = nestedData.data;
            console.log('✅ Found reports at response.data.data.data (array), count:', reportsArray.length);
          } else if (Array.isArray(nestedData.reports)) {
            reportsArray = nestedData.reports;
            console.log('✅ Found reports at response.data.data.reports (array), count:', reportsArray.length);
          } else {
            console.warn('⚠️ response.data.data exists but is not an array:', nestedData);
            console.warn('⚠️ nestedData keys:', nestedData ? Object.keys(nestedData) : 'null');
          }
        } else if ((response.data as any).reports && Array.isArray((response.data as any).reports)) {
          reportsArray = (response.data as any).reports;
          console.log('✅ Found reports at response.data.reports (array), count:', reportsArray.length);
        } else {
          console.warn('⚠️ Unexpected response structure');
          console.warn('⚠️ response.data:', response.data);
          console.warn('⚠️ response.data keys:', response.data ? Object.keys(response.data as any) : 'null');
        }
        
        console.log('📊 Final reportsArray length:', reportsArray.length);
        
        if (Array.isArray(reportsArray) && reportsArray.length > 0) {
          // Filter by current cohort if needed
          let filteredReports = reportsArray;
          if (cohortId) {
            console.log('🔍 Filtering reports by cohortId:', cohortId);
            console.log('🔍 First report cohort_id:', reportsArray[0]?.cohort_id);
            filteredReports = reportsArray.filter((report: any) => {
              const matches = report.cohort_id?.toString() === cohortId || 
                     report.cohort_id?.toString() === cohort?.cohort_id?.toString();
              if (!matches) {
                console.log('❌ Filtered out report:', report.id, 'cohort_id:', report.cohort_id, 'vs cohortId:', cohortId);
              }
              return matches;
            });
            console.log('📊 Filtered reports count:', filteredReports.length);
          }
          
          // Transform API data to match existing structure
          const transformedReports = filteredReports.map((report: any) => {
            console.log('📝 Transforming report:', report.id, 'cohort_id:', report.cohort_id);
            return {
              id: report.id?.toString() || report.report_id?.toString() || '',
              reportId: report.id || report.report_id,
              team_id: report.team_id || report.teamId || null,
              team_name: report.team_name || report.teamName || report.team?.name || (report.team_id ? `Team ${report.team_id}` : 'My Team'),
              student_id: report.student_id,
              student_name: report.student_name || 'Student',
              cohort_id: report.cohort_id,
              cohort_name: report.cohort_name || cohort?.name || 'Cohort',
              week_start: report.week_start,
              week_end: report.week_end,
              work_done: report.work_done || '',
              planned_work: report.planned_work || '',
              next_week: report.next_week || '',
              challenges: report.challenges || '',
              progress_item_ids: Array.isArray(report.progress_items) 
                ? report.progress_items.map((item: any) => item.id || item.progress_item_id)
                : (report.progress_item_ids || []),
              progress_items: report.progress_items || [],
              comments: report.comments || [],
              document_url: report.document_url,
              reviewed_by: report.reviewed_by,
              status: report.status || 'Pending Verification',
              created_at: report.created_at,
              updated_at: report.updated_at,
              submittedAt: report.created_at,
            };
          });
          
          console.log('✅ Transformed reports count:', transformedReports.length);
          console.log('✅ Setting teamReports state:', transformedReports);
          setTeamReports(transformedReports);
        } else {
          console.warn('⚠️ No reports array found or array is empty');
          console.warn('⚠️ reportsArray:', reportsArray);
          console.warn('⚠️ reportsArray length:', reportsArray?.length);
          setTeamReports([]);
        }
      } else {
        console.warn('⚠️ API response not successful or no data');
        console.warn('⚠️ response.success:', response.success);
        console.warn('⚠️ response.data:', response.data);
        setTeamReports([]);
      }
    } catch (error) {
      console.error('❌ Error fetching team weekly reports:', error);
      setTeamReports([]);
    } finally {
      setTeamReportsLoading(false);
    }
  };

  const fetchWeeklyReports = async () => {
    try {
      setReportsLoading(true);
      console.log('📡 Fetching weekly reports...');
      const response = await studentWeeklyReportApi.getWeeklyReports();
      
      console.log('📥 Full API Response:', JSON.stringify(response, null, 2));
      console.log('📥 API Response success:', response.success);
      console.log('📥 API Response data:', response.data);
      console.log('📊 Response data type:', typeof response.data);
      console.log('📊 Is array?', Array.isArray(response.data));
      
      if (response.success) {
        // Handle the case where API wrapper returns the array directly or nested structure
        let reportsArray: any[] = [];
        
        if (Array.isArray(response.data)) {
          // API wrapper already extracted the array
          reportsArray = response.data;
        } else if (response.data && typeof response.data === 'object' && (response.data as any).data) {
          // Nested structure: response.data.data
          reportsArray = (response.data as any).data;
        } else if (response.data && Array.isArray((response.data as any).reports)) {
          // Alternative nested structure
          reportsArray = (response.data as any).reports;
        }
        
        console.log('📊 Extracted reports array:', reportsArray);
        console.log('📊 Array length:', reportsArray?.length || 0);
        console.log('📊 Current cohort ID:', cohortId);
        
        if (Array.isArray(reportsArray) && reportsArray.length > 0) {
          console.log('📊 Processing reports. Current cohort ID from URL:', cohortId);
          console.log('📊 Sample report cohort_id:', reportsArray[0]?.cohort_id);
          
          // Filter reports by current cohort if cohort_id is available
          let filteredReports = reportsArray;
          if (cohortId) {
            // Try to match by string comparison and number comparison
            filteredReports = reportsArray.filter((report: any) => {
              const match = report.cohort_id?.toString() === cohortId || 
                           report.cohort_id?.toString() === cohort?.cohort_id?.toString();
              if (!match) {
                console.log('❌ Filtered out report:', report.id, 'cohort_id:', report.cohort_id, 'URL cohort:', cohortId);
              }
              return match;
            });
            console.log('📊 Total reports from API:', reportsArray.length);
            console.log('📊 Filtered reports for cohort', cohortId + ':', filteredReports.length);
          } else {
            console.log('⚠️ No cohortId available, showing all reports');
          }
          
          if (filteredReports.length === 0 && reportsArray.length > 0) {
            console.log('⚠️ No reports after filtering. This might be a cohort ID mismatch.');
            console.log('📊 Cohort ID comparison:', {
              urlCohortId: cohortId,
              urlCohortIdType: typeof cohortId,
              firstReportCohortId: reportsArray[0]?.cohort_id,
              firstReportCohortIdType: typeof reportsArray[0]?.cohort_id,
              matchResult: reportsArray[0]?.cohort_id?.toString() === cohortId
            });
            // Temporarily show all reports for debugging
            console.log('🔧 DEBUG: Showing all reports since filter returned empty');
            filteredReports = reportsArray;
          }
          
          // Transform API data to match existing structure
          const transformedReports = filteredReports.map((report: any) => {
            console.log('📝 Processing report:', report);
            return {
              id: report.id?.toString() || report.report_id?.toString() || '',
              cohort_id: report.cohort_id,
              cohort_name: report.cohort_name,
              student_id: report.student_id,
              student_name: report.student_name,
              week_start: report.week_start,
              week_end: report.week_end,
              work_done: report.work_done || '',
              planned_work: report.planned_work || '',
              next_week: report.next_week || '',
              challenges: report.challenges || '',
              progress_item_ids: report.progress_items || [],
              progress_items: report.progress_items || [],
              comments: report.comments || [],
              document_url: report.document_url,
              reviewed_by: report.reviewed_by,
              status: report.status || 'Pending Verification',
              created_at: report.created_at,
              updated_at: report.updated_at,
              submittedAt: report.created_at,
              grade: null,
              feedback: null,
              needsResubmission: false
            };
          });
          
          console.log('✅ Transformed reports:', JSON.stringify(transformedReports, null, 2));
          console.log('✅ Final reports count:', transformedReports.length);
          setProgressReports(transformedReports);
          console.log('✅ State updated with reports. Render should show', transformedReports.length, 'reports.');
        } else {
          console.log('⚠️ No reports found or data is not an array');
          console.log('⚠️ Reports array:', reportsArray);
          console.log('⚠️ Set empty array');
          setProgressReports([]);
        }
      } else {
        console.log('⚠️ API response not successful');
        setProgressReports([]);
      }
    } catch (error) {
      console.error('❌ Error fetching weekly reports:', error);
      setProgressReports([]);
    } finally {
      setReportsLoading(false);
    }
  };

  const fetchMentorFeedback = async () => {
    try {
      setMentorFeedbackLoading(true);
      console.log('📡 Fetching mentor feedback for student...');
      console.log('👤 Current user:', user ? { id: user.id || user.user_id, role: user.role } : 'null');
      
      // Students don't need to pass their ID - backend uses authenticated user from token
      // The backend automatically filters feedback to only show public feedback from assigned mentors
      // Ensure role is lowercase for backend matching
      const userRole = user?.role?.toLowerCase() || 'student';
      console.log('🔑 Using role:', userRole);
      
      // For students, don't pass student_id - backend uses authenticated user from token
      // Students only see public feedback from their assigned mentors
      const response = await mentorFeedbackApi.getFeedbacks(undefined, userRole);
      
      console.log('📥 Mentor feedback API response:', response);
      console.log('📊 Response data type:', typeof response.data);
      console.log('📊 Response data is array:', Array.isArray(response.data));
      
      if (response.success && response.data) {
        // The API already extracted the array, so response.data should be the array
        const feedbackArray = Array.isArray(response.data) ? response.data : [];
        
        console.log('📋 Raw feedback data:', feedbackArray);
        console.log('📊 Feedback count before filtering:', feedbackArray.length);
        
        // Filter out archived feedback and transform data
        const transformedFeedback = feedbackArray
          .filter((fb: any) => {
            const isArchived = fb.is_archived === true || fb.isArchived === true;
            if (isArchived) {
              console.log('🚫 Filtering out archived feedback:', fb.id);
            }
            return !isArchived;
          })
          .map((fb: any) => ({
          id: fb.id?.toString() || '',
          title: fb.item_name || `Feedback on ${fb.mentor_report_id ? 'Report' : 'Progress Item'}`,
          content: fb.comment || '',
          mentorName: fb.mentor_name || 'Mentor',
          createdAt: fb.created_at || fb.updated_at || new Date().toISOString(),
          type: fb.item_id ? 'progress_item' : 'report_feedback',
          priority: fb.rating && fb.rating >= 4 ? 'high' : fb.rating && fb.rating >= 3 ? 'medium' : 'low',
          rating: fb.rating,
          recommendation: fb.recommendation || '',
          mentorReportId: fb.mentor_report_id,
          itemId: fb.item_id,
          studentId: fb.student_id
        }));
        
        console.log('✅ Transformed feedback:', transformedFeedback);
        console.log('✅ Transformed feedback count:', transformedFeedback.length);
        setMentorFeedback(transformedFeedback);
        console.log('✅ Loaded mentor feedback:', transformedFeedback.length);
      } else {
        console.log('⚠️ No mentor feedback found');
        setMentorFeedback([]);
      }
    } catch (error) {
      console.error('❌ Error fetching mentor feedback:', error);
      setMentorFeedback([]);
    } finally {
      setMentorFeedbackLoading(false);
    }
  };

  const fetchCohortData = async () => {
    if (!cohortId) {
      setError('No cohort ID provided');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);

      console.log('📡 Fetching student cohort by ID...');
      // Fetch the specific cohort by ID
      const apiResponse = await fetchStudentCohortsByID(cohortId);
      console.log('📥 Received API response:', apiResponse);
      
      // The API returns { data: { cohorts: [...] }, status, status_code }
      // Extract the cohort from the data.cohorts array
      const cohortData = (apiResponse as any)?.data?.cohorts?.[0];
      console.log('📦 Extracted cohort data:', cohortData);
      
      if (!cohortData) {
        throw new Error(`Cohort ${cohortId} not found in the response`);
      }
      
      setCohort(cohortData);
      
      // Extract members from the response if available
      if (cohortData.students || cohortData.supervisors || cohortData.mentors) {
        const supervisors = (cohortData.supervisors || []).map((supervisor: any) => ({
          id: supervisor.user_id?.toString() || supervisor.id?.toString() || 'unknown',
          name: supervisor.full_name || 'Unnamed Supervisor',
          email: supervisor.email || '',
          role: 'Supervisor'
        }));

        const students = (cohortData.students || []).map((student: any) => ({
          id: student.user_id?.toString() || student.id?.toString() || 'unknown',
          name: student.full_name || 'Unnamed Student',
          email: student.email || '',
          role: 'Student'
        }));

        const mentors = (cohortData.mentors || []).map((mentor: any) => ({
          id: mentor.user_id?.toString() || mentor.id?.toString() || 'unknown',
          name: mentor.full_name || 'Unnamed Mentor',
          email: mentor.email || '',
          role: 'Mentor'
        }));

        setMembers({ supervisors, students, mentors });
      } else {
        // If no members in response, set empty arrays
        setMembers({ supervisors: [], students: [], mentors: [] });
      }

    } catch (err) {
      console.error('❌ Error in fetchCohortData:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch cohort data');
    } finally {
      setLoading(false);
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
      label: 'Academic',
      tabs: [
        { id: 'tasks', label: 'My Tasks', icon: ClipboardList },
        { id: 'team-tasks', label: 'Team Tasks', icon: ClipboardList },
        { id: 'progress-reports', label: 'Progress Reports', icon: FileText },
        { id: 'team-reports', label: 'Team Reports', icon: Users2 },
        { id: 'feedback', label: 'Mentor Feedback', icon: MessageCircle }
      ]
    },
    {
      label: 'Communications',
      tabs: [
        { id: 'announcements', label: 'Announcements', icon: Bell },
        { id: 'events', label: 'Events', icon: Calendar }
      ]
    },
    {
      label: 'People',
      tabs: [
        { id: 'team-members', label: 'Team Members', icon: Users2 },
        { id: 'mentors', label: 'My Mentors', icon: UserCheck }
      ]
    }
  ];

  const tabs = tabGroups.flatMap(group => group.tabs);

  const handleProgressSubmission = async (success: boolean) => {
    if (success) {
      console.log('✅ Progress report submitted successfully');
      // Refresh the weekly reports after successful submission
      await fetchWeeklyReports();
    }
    setShowProgressModal(false);
  };

  const handleTaskView = (success: boolean) => {
    setShowTaskModal(false);
  };

  const handleFeedbackView = (success: boolean) => {
    setShowFeedbackModal(false);
  };

  const openUpdateTask = (task: Task) => {
    setTaskToUpdate(task);
    setShowTaskUpdateModal(true);
  };

  // Progress item management handlers
  const handleManageProgressItem = (item: any, action: 'archive' | 'unarchive' | 'delete', type: 'individual' | 'team') => {
    console.log('🔧 handleManageProgressItem called:', { item, action, type });
    const itemId = item.id;
    console.log('🔧 Item ID:', itemId);
    if (!itemId) {
      console.error('❌ Item ID not found:', item);
      alert('Item ID not found');
      return;
    }
    console.log('🔧 Setting state:', { itemId, action, type });
    setSelectedProgressItemIds([itemId]);
    setManageProgressItemAction(action);
    setManageProgressItemType(type);
    setShowManageProgressItemModal(true);
    console.log('🔧 Modal should now be visible');
  };

  const confirmManageProgressItemAction = async () => {
    if (!manageProgressItemAction || selectedProgressItemIds.length === 0) return;

    try {
      setManagingProgressItem(true);
      const itemIds = selectedProgressItemIds.map(id => typeof id === 'string' ? parseInt(id) : id);
      
      const response = await studentProgressItemApi.manageProgressItems(itemIds, manageProgressItemAction);

      if (response.success) {
        setToast({ message: response.message || `Progress item ${manageProgressItemAction}d successfully`, type: 'success' });
        
        // For delete action, immediately remove from state (optimistic update)
        if (manageProgressItemAction === 'delete') {
          if (manageProgressItemType === 'individual') {
            setTasks(prevTasks => {
              console.log('🗑️ Removing deleted progress items from state:', itemIds);
              const filtered = prevTasks.filter(task => {
                const taskId = task.id;
                const taskIdNum = typeof taskId === 'string' ? parseInt(taskId) : taskId;
                return !itemIds.some(id => {
                  const idNum = typeof id === 'string' ? parseInt(id) : id;
                  return idNum === taskIdNum;
                });
              });
              return filtered;
            });
          } else {
            setTeamTasks(prevTasks => {
              console.log('🗑️ Removing deleted team progress items from state:', itemIds);
              const filtered = prevTasks.filter(task => {
                const taskId = task.id;
                const taskIdNum = typeof taskId === 'string' ? parseInt(taskId) : taskId;
                return !itemIds.some(id => {
                  const idNum = typeof id === 'string' ? parseInt(id) : id;
                  return idNum === taskIdNum;
                });
              });
              return filtered;
            });
          }
        } else if (manageProgressItemAction === 'archive') {
          // For archive, remove from state immediately (they should not appear in active list)
          if (manageProgressItemType === 'individual') {
            setTasks(prevTasks => {
              console.log('📦 Removing archived progress items from state:', itemIds);
              const filtered = prevTasks.filter(task => {
                const taskId = task.id;
                const taskIdNum = typeof taskId === 'string' ? parseInt(taskId) : taskId;
                const shouldRemove = itemIds.some(id => {
                  const idNum = typeof id === 'string' ? parseInt(id) : id;
                  return idNum === taskIdNum;
                });
                return !shouldRemove;
              });
              return filtered;
            });
          } else {
            setTeamTasks(prevTasks => {
              console.log('📦 Removing archived team progress items from state:', itemIds);
              const filtered = prevTasks.filter(task => {
                const taskId = task.id;
                const taskIdNum = typeof taskId === 'string' ? parseInt(taskId) : taskId;
                const shouldRemove = itemIds.some(id => {
                  const idNum = typeof id === 'string' ? parseInt(id) : id;
                  return idNum === taskIdNum;
                });
                return !shouldRemove;
              });
              return filtered;
            });
          }
        } else if (manageProgressItemAction === 'unarchive') {
          // For unarchive, keep the items (they'll be refreshed from API)
          console.log('📤 Unarchiving progress items - will refresh from API');
        }
        
        // Refresh data from API to ensure consistency
        if (manageProgressItemType === 'individual') {
          // Reload individual tasks
          try {
            const numericCohortId = (cohort?.cohort_id) ? cohort.cohort_id : (parseInt(cohortId || '0') || undefined);
            const res = await studentProgressItemApi.getProgressEntitiesWithItems({ cohort_id: numericCohortId });
            if (res.success && Array.isArray(res.data)) {
              const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
              const individualTasks = flattened.filter((item: any) => {
                const hasTeamRef = item.team_ref_id || item.team_id || item.teamId || item.team?.id;
                return !hasTeamRef;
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
                } as Task;
              });
              setTasks(mapped);
            }
          } catch (e) {
            console.error('Failed to reload individual tasks', e);
          }
        } else {
          // Reload team tasks
          try {
            const numericCohortId = (cohort?.cohort_id) ? cohort.cohort_id : (parseInt(cohortId || '0') || undefined);
            let res = await studentTeamProgressItemApi.getTeamProgressEntities();
            if (res.success && Array.isArray(res.data)) {
              const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
              const teamTasks = flattened.filter((item: any) => {
                const hasTeamRef = item.team_ref_id || item.team_id || item.teamId || item.team?.id;
                return hasTeamRef;
              });
              const mapped: Task[] = teamTasks.map((item: any) => {
                const statusRaw = (item.student_status || '').toString().toLowerCase();
                const status = statusRaw.includes('progress') ? 'in_progress' : (statusRaw.includes('complete') ? 'completed' : 'pending');
                const perf = Number(item.performance) || 0;
                const progress = perf <= 1 ? Math.round(perf * 100) : Math.round(perf);
                const assignedTo = item.assigned_to ? `${item.assigned_to.first_name || ''} ${item.assigned_to.last_name || ''}`.trim() : '';
                const teamName = item.team_name || (item.team_id ? `Team ${item.team_id}` : 'Team');
                return {
                  id: String(item.id),
                  title: item.phase_name || teamName,
                  description: item.phase_name || teamName,
                  verificationStatus: (item.verified_status || 'Pending Verification').toString(),
                  priority: 'medium',
                  status,
                  progress,
                  assignedTo,
                  type: (item.progress_type || '').toString().toLowerCase() || 'task',
                  teamId: item.team_id,
                  assignedToId: item.assigned_to?.id || item.assigned_to?.user_id,
                } as Task;
              });
              setTeamTasks(mapped);
            }
          } catch (e) {
            console.error('Failed to reload team tasks', e);
          }
        }
        
        setShowManageProgressItemModal(false);
        setSelectedProgressItemIds([]);
        setManageProgressItemAction(null);
      } else {
        setToast({ message: response.message || `Failed to ${manageProgressItemAction} progress item`, type: 'error' });
      }
    } catch (error) {
      console.error(`Error ${manageProgressItemAction}ing progress item:`, error);
      setToast({ 
        message: error instanceof Error ? error.message : `Failed to ${manageProgressItemAction} progress item`, 
        type: 'error' 
      });
    } finally {
      setManagingProgressItem(false);
    }
  };
  const handleTaskUpdated = async (success: boolean) => {
    setShowTaskUpdateModal(false);
    setTaskToUpdate(null);
    if (success) {
      // reload tasks
      try {
        const numericCohortId = (cohort?.cohort_id) ? cohort.cohort_id : (parseInt(cohortId || '0') || undefined);
        const res = await studentProgressItemApi.getProgressEntitiesWithItems({ cohort_id: numericCohortId });
        if (res.success && Array.isArray(res.data)) {
          const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
          const mapped: Task[] = flattened.map((item: any) => {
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
            };
          });
          setTasks(mapped);
          const avg = mapped.length ? Math.round(mapped.reduce((sum, t) => sum + (t.progress || 0), 0) / mapped.length) : 0;
          setOverallProgress(avg);
        }
      } catch (e) {
        console.error('Failed to refresh tasks', e);
      }
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'submitted':
        return 'bg-purple-100 text-purple-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const openTeamUpdateTask = (task: Task) => {
    setTeamTaskToUpdate(task);
    setShowTeamTaskUpdateModal(true);
  };
  const handleTeamTaskUpdated = async (success: boolean) => {
    setShowTeamTaskUpdateModal(false);
    setTeamTaskToUpdate(null);
    if (success) {
      // refresh team tasks using existing loader
      try {
        const numericCohortId = (cohort?.cohort_id) ? cohort.cohort_id : (parseInt(cohortId || '0') || undefined);
        let res = await studentTeamProgressItemApi.getTeamProgressEntities();
        if ((!res.success || !Array.isArray(res.data) || res.data.length === 0) && numericCohortId) {
          res = await studentTeamProgressItemApi.getTeamProgressEntities({ cohort_id: numericCohortId });
        }
        if (res.success && Array.isArray(res.data)) {
          const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
          const mapped: Task[] = flattened.map((item: any) => {
            const statusRaw = (item.student_status || '').toString().toLowerCase();
            const status = statusRaw.includes('progress') ? 'in_progress' : (statusRaw.includes('complete') ? 'completed' : 'pending');
            const perf = Number(item.performance) || 0;
            const progress = perf <= 1 ? Math.round(perf * 100) : Math.round(perf);
            const assignedTo = item.assigned_to ? `${item.assigned_to.first_name || ''} ${item.assigned_to.last_name || ''}`.trim() : '';
            const teamName = item.team_name || (item.team_id ? `Team ${item.team_id}` : 'Team');
            return {
              id: String(item.id),
              title: item.phase_name || teamName,
              description: item.phase_name || teamName,
              verificationStatus: (item.verified_status || 'Pending Verification').toString(),
              priority: 'medium',
              status,
              progress,
              assignedTo,
              type: (item.progress_type || '').toString().toLowerCase() || 'task',
              // @ts-ignore
              teamId: item.team_id,
              // @ts-ignore
              assignedToId: item.assigned_to?.id || item.assigned_to?.user_id,
            };
          });
          setTeamTasks(mapped);
          const avgTeam = mapped.length ? Math.round(mapped.reduce((sum, t) => sum + (t.progress || 0), 0) / mapped.length) : 0;
          setTeamOverallProgress(avgTeam);
        }
      } catch (e) {
        console.error('Failed to refresh team tasks', e);
      }
    }
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["student"]}>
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
      <ProtectedRoute allowedRoles={["student"]}>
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
    <ProtectedRoute allowedRoles={["student"]}>
      <ProfileCompletionGuard>
        <DashboardLayout>
          <div className="space-y-8 p-6 bg-gradient-to-br from-gray-50 via-white to-gray-50 min-h-screen">
            {/* Header */}
            <div style={{ background: '#0c1e74' }} className="rounded-2xl shadow-xl border-0 p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <BookOpen className="h-8 w-8 text-white" />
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
                      <span>{members.mentors.length} Mentors</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                <button 
                    onClick={() => setShowProgressModal(true)} 
                    className="bg-white hover:bg-gray-50 text-blue-900 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 px-4 py-2 rounded-lg flex items-center"
                    style={{ color: '#0c1e74' }}
                  >
                    <Plus size={18} className="mr-2" />
                    Submit Progress Report
                  </button>
                  <button 
                    onClick={() => setShowStudentTaskCreateModal(true)} 
                    className="bg-white hover:bg-gray-50 text-blue-900 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 px-4 py-2 rounded-lg flex items-center"
                    style={{ color: '#0c1e74' }}
                  >
                    <Plus size={18} className="mr-2" />
                    Submit Progress Task
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer">
                <div className="flex items-center">
                  <div className="p-3 rounded-xl group-hover:scale-110 transition-transform duration-300" style={{ backgroundColor: '#0c1e74' }}>
                    <ClipboardList className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Active Tasks</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{tasks.filter(t => t.status === 'in_progress' || t.status === 'pending').length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <FileText className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Reports Submitted</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{progressReports.filter(r => r.status === 'submitted').length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Bell className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">New Announcements</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{announcements.filter(a => new Date(a.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <TrendingUp className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Avg Grade</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">A-</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-50/50">
                <div className="px-6 py-4">
                  {/* Group Labels Row */}
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                    {tabGroups.map((group) => {
                      const isExpanded = expandedGroup === group.label;
                      const hasActiveTab = group.tabs.some(tab => tab.id === activeTab);
                      return (
                        <button
                          key={group.label}
                          onClick={() => handleGroupClick(group.label, group.tabs)}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 whitespace-nowrap group flex-shrink-0 ${
                            isExpanded || hasActiveTab
                              ? 'bg-blue-600 text-white shadow-md hover:bg-blue-700'
                              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          <span>{group.label}</span>
                          {isExpanded ? (
                            <ChevronDown size={16} className="transition-transform duration-300" />
                          ) : (
                            <ChevronRight size={16} className="transition-transform duration-300" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tabs for Expanded Group */}
                  {expandedGroup && (
                    <div className="pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                      {tabGroups
                        .filter(group => group.label === expandedGroup)
                        .map((group) => (
                          <nav key={group.label} className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                            {group.tabs.map((tab) => {
                              const Icon = tab.icon;
                              return (
                                <button
                                  key={tab.id}
                                  onClick={() => setActiveTab(tab.id)}
                                  className={`flex items-center gap-2 py-2.5 px-4 border-b-2 font-semibold text-sm transition-all duration-300 whitespace-nowrap relative rounded-t-lg group flex-shrink-0 ${
                                    activeTab === tab.id
                                      ? 'border-blue-500 text-blue-600 bg-blue-50/80 font-bold shadow-sm'
                                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50/80 hover:border-gray-300'
                                  }`}
                                >
                                  <Icon size={16} className={`transition-transform duration-300 ${activeTab === tab.id ? 'scale-110' : 'group-hover:scale-105'}`} />
                                  <span>{tab.label}</span>
                                  {activeTab === tab.id && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 rounded-full" />
                                  )}
                                </button>
                              );
                            })}
                          </nav>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-8">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-8 border border-gray-200 shadow-sm">
                        <div className="flex items-center space-x-3 mb-6">
                          <div className="p-3 rounded-xl" style={{ backgroundColor: '#0c1e74' }}>
                            <TrendingUp className="h-6 w-6 text-white" />
                          </div>
                          <h3 className="text-xl font-bold text-gray-900">My Progress</h3>
                        </div>
                        <div className="space-y-6">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                              <span className="text-2xl font-bold" style={{ color: '#0c1e74' }}>{overallProgress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                              <div className="h-3 rounded-full transition-all duration-500" style={{ width: `${overallProgress}%`, backgroundColor: '#0c1e74' }}></div>
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium text-gray-700">Team Overall Progress</span>
                              <span className="text-2xl font-bold" style={{ color: '#0c1e74' }}>{teamOverallProgress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                              <div className="h-3 rounded-full transition-all duration-500" style={{ width: `${teamOverallProgress}%`, backgroundColor: '#0c1e74' }}></div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/70 rounded-lg p-4">
                              <p className="text-sm text-gray-600 mb-1">Completed</p>
                              <p className="text-2xl font-bold text-green-600">{tasks.filter(t => t.status === 'completed').length}</p>
                            </div>
                            <div className="bg-white/70 rounded-lg p-4">
                              <p className="text-sm text-gray-600 mb-1">Pending</p>
                              <p className="text-2xl font-bold text-orange-600">{tasks.filter(t => t.status === 'pending').length}</p>
                            </div>
                            <div className="bg-white/70 rounded-lg p-4">
                              <p className="text-sm text-gray-600 mb-1">Team Completed</p>
                              <p className="text-2xl font-bold text-green-600">{teamTasks.filter(t => t.status === 'completed').length}</p>
                            </div>
                            <div className="bg-white/70 rounded-lg p-4">
                              <p className="text-sm text-gray-600 mb-1">Team Pending</p>
                              <p className="text-2xl font-bold text-orange-600">{teamTasks.filter(t => t.status === 'pending').length}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-8 border border-gray-200 shadow-sm">
                        <div className="flex items-center space-x-3 mb-6">
                          <div className="p-3 bg-purple-500 rounded-xl">
                            <Clock className="h-6 w-6 text-white" />
                          </div>
                          <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
                        </div>
                        <div className="space-y-4">
                          <div className="flex items-start space-x-3 p-3 bg-white/70 rounded-lg hover:bg-white transition-colors">
                            <div className="w-3 h-3 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-700 font-medium">Progress report submitted</p>
                              <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                            </div>
                          </div>
                          <div className="flex items-start space-x-3 p-3 bg-white/70 rounded-lg hover:bg-white transition-colors">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-700 font-medium">Task completed: Literature Review</p>
                              <p className="text-xs text-gray-500 mt-1">1 day ago</p>
                            </div>
                          </div>
                          <div className="flex items-start space-x-3 p-3 bg-white/70 rounded-lg hover:bg-white transition-colors">
                            <div className="w-3 h-3 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-700 font-medium">New announcement received</p>
                              <p className="text-xs text-gray-500 mt-1">2 days ago</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tasks Tab */}
                {activeTab === 'tasks' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">My Progress Tasks</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined">
                          <Filter size={16} className="mr-2" />
                          Filter
                        </Buttons>
                        <Buttons variant="outlined" onClick={() => setShowStudentTaskCreateModal(true)}>
                          <Eye size={16} className="mr-2" />
                          View Details
                        </Buttons>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {tasks.map((task) => (
                        <div key={task.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all duration-300 hover:border-gray-300 group">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start space-x-4 flex-1">
                              <div className="p-3 rounded-xl group-hover:scale-110 transition-transform duration-300" style={{ backgroundColor: '#0c1e74' }}>
                                <ClipboardList className="h-6 w-6 text-white" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-bold text-gray-900 mb-1 text-lg">{task.title}</h4>
                                <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                                <div className="flex items-center space-x-4 text-xs text-gray-500 flex-wrap gap-2">
                                  <div className="flex items-center space-x-1">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${task.verificationStatus.toLowerCase().includes('verified') ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-yellow-100 text-yellow-800 border border-yellow-200'}`}>
                                      {task.verificationStatus}
                                    </span>
                                  </div>
                                  <span>•</span>
                                  <span>Assigned to: {task.assignedTo || 'Me'}</span>
                                  <span>•</span>
                                  <span className="capitalize">Type: {task.type}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end space-y-2 ml-4">
                              <span className={`px-3 py-1.5 text-xs font-semibold rounded-full capitalize ${getPriorityColor(task.priority)} border`}>
                                {task.priority}
                              </span>
                              <span className={`px-3 py-1.5 text-xs font-semibold rounded-full capitalize ${getStatusColor(task.status)} border`}>
                                {task.status.replace('_', ' ')}
                              </span>
                              <Buttons size="small" onClick={() => openUpdateTask(task)}>
                                Update
                              </Buttons>
                            </div>
                          </div>
                          {task.progress > 0 && (
                              <div className="space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                  <span className="text-gray-600 font-medium">Task Progress</span>
                                  <span className="font-bold" style={{ color: '#0c1e74' }}>{task.progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                                  <div 
                                    className="h-2.5 rounded-full transition-all duration-500" 
                                    style={{ width: `${task.progress}%`, backgroundColor: '#0c1e74' }}
                                  ></div>
                                </div>
                              </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Team Tasks Tab */}
                {activeTab === 'team-tasks' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Team Tasks</h3>
                      <Buttons onClick={() => setShowTeamTaskModal(true)}>
                        <Plus size={16} className="mr-2" />
                        Submit Team Task
                      </Buttons>
                    </div>
                    <div className="space-y-4">
                      {teamTasks.map((task) => (
                        <div key={task.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all duration-300 hover:border-gray-300 group">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start space-x-4 flex-1">
                              <div className="p-3 rounded-xl group-hover:scale-110 transition-transform duration-300" style={{ backgroundColor: '#0c1e74' }}>
                                <ClipboardList className="h-6 w-6 text-white" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-bold text-gray-900 mb-1 text-lg">{task.title}</h4>
                                <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                                <div className="flex items-center space-x-4 text-xs text-gray-500 flex-wrap gap-2">
                                  <div className="flex items-center space-x-1">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${task.verificationStatus.toLowerCase().includes('verified') ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-yellow-100 text-yellow-800 border border-yellow-200'}`}>
                                      {task.verificationStatus}
                                    </span>
                                  </div>
                                  <span>•</span>
                                  <span>Assigned to: {task.assignedTo || 'Team'}</span>
                                  <span>•</span>
                                  <span className="capitalize">Type: {task.type}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end space-y-2 ml-4">
                              <span className={`px-3 py-1.5 text-xs font-semibold rounded-full capitalize ${getPriorityColor(task.priority)} border`}>
                                {task.priority}
                              </span>
                              <span className={`px-3 py-1.5 text-xs font-semibold rounded-full capitalize ${getStatusColor(task.status)} border`}>
                                {task.status.replace('_', ' ')}
                              </span>
                              {/* Management Actions Dropdown for Team Progress Tasks */}
                              <div className="relative">
                                <button
                                  onClick={(e: React.MouseEvent) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const taskId = task.id;
                                    console.log('🔽 Team progress task dropdown clicked:', { taskId, openProgressItemDropdownId });
                                    setOpenProgressItemDropdownId(openProgressItemDropdownId === taskId ? null : taskId);
                                  }}
                                  className="dropdown-trigger-button inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 text-gray-600 hover:text-gray-700 hover:border-gray-400 transition-colors"
                                  title="More Actions"
                                  type="button"
                                >
                                  <MoreVertical size={14} />
                                </button>
                                {/* Dropdown menu - shown when clicked */}
                                {(() => {
                                  const taskId = task.id;
                                  const isOpen = openProgressItemDropdownId === taskId || 
                                                openProgressItemDropdownId?.toString() === taskId?.toString() ||
                                                String(openProgressItemDropdownId) === String(taskId);
                                  return isOpen ? (
                                    <div className="dropdown-menu-container absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                                      <div className="py-1">
                                        <button
                                          onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            console.log('📦 Archive button clicked for team progress item:', task);
                                            setOpenProgressItemDropdownId(null);
                                            handleManageProgressItem(task, 'archive', 'team');
                                          }}
                                          type="button"
                                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center cursor-pointer"
                                        >
                                          <Archive size={14} className="mr-2" />
                                          Archive
                                        </button>
                                        <button
                                          onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            console.log('📤 Unarchive button clicked for team progress item:', task);
                                            setOpenProgressItemDropdownId(null);
                                            handleManageProgressItem(task, 'unarchive', 'team');
                                          }}
                                          type="button"
                                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center cursor-pointer"
                                        >
                                          <ArchiveRestore size={14} className="mr-2" />
                                          Unarchive
                                        </button>
                                        <button
                                          onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            console.log('🗑️ Delete button clicked for team progress item:', task);
                                            setOpenProgressItemDropdownId(null);
                                            handleManageProgressItem(task, 'delete', 'team');
                                          }}
                                          type="button"
                                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center cursor-pointer"
                                        >
                                          <Trash2 size={14} className="mr-2" />
                                          Delete
                                        </button>
                                      </div>
                                    </div>
                                  ) : null;
                                })()}
                              </div>
                            </div>
                          </div>
                          {task.progress > 0 && (
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-600 font-medium">Task Progress</span>
                                <span className="font-bold" style={{ color: '#0c1e74' }}>{task.progress}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                                <div className="h-2.5 rounded-full transition-all duration-500" style={{ width: `${task.progress}%`, backgroundColor: '#0c1e74' }}></div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Progress Reports Tab */}
                {activeTab === 'progress-reports' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">My Progress Reports</h3>
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => {
                            setProgressReportToEdit(null);
                            setShowProgressModal(true);
                          }} 
                          className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-4 py-2 rounded-lg flex items-center shadow-md hover:shadow-lg transition-all duration-200"
                          style={{ background: '#0c1e74' }}
                        >
                          <Plus size={16} className="mr-2" />
                          Submit New Report
                        </button>
                        <button className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold px-4 py-2 rounded-lg flex items-center transition-all duration-200">
                          <Download size={16} className="mr-2" />
                          Export
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto shadow-sm border border-gray-200 rounded-xl">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Week</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cohort</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Linked Tasks</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {progressReports.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center">
                                  <FileText className="h-12 w-12 text-gray-400 mb-4" />
                                  <h4 className="text-lg font-semibold text-gray-700 mb-2">No Progress Reports Yet</h4>
                                  <p className="text-sm text-gray-500 mb-6">You haven't submitted any progress reports yet.</p>
                                  <button 
                                    onClick={() => {
                                      setProgressReportToEdit(null);
                                      setShowProgressModal(true);
                                    }} 
                                    className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-4 py-2 rounded-lg flex items-center transition-all duration-200"
                                    style={{ background: '#0c1e74' }}
                                  >
                                    <Plus size={16} className="mr-2" />
                                    Submit Your First Report
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            progressReports.map((report: any) => (
                            <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {report.week_start ? new Date(report.week_start).toLocaleDateString() : 'N/A'} - {report.week_end ? new Date(report.week_end).toLocaleDateString() : 'N/A'}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                {report.cohort_name || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(report.status)} border`}>
                                  {report.status.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="px-6 py-4 max-w-sm">
                                <div className="text-xs text-gray-600">
                                  {Array.isArray(report.progress_items) && report.progress_items.length > 0 ? (
                                    <div className="space-y-1">
                                      <div className="font-medium">{report.progress_items.length} linked</div>
                                      <div className="text-gray-500 truncate">
                                        {report.progress_items.slice(0, 2).map((it: any) => it.phase_name).join(', ')}
                                        {report.progress_items.length > 2 ? '…' : ''}
                                      </div>
                                    </div>
                                  ) : (
                                    '-'
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {report.created_at ? new Date(report.created_at).toLocaleDateString() : '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <Buttons variant="outlined" size="small" onClick={() => {
                                    setSelectedWeeklyReportId(report.id);
                                    setSelectedWeeklyReportType('individual');
                                    setShowWeeklyReportDetails(true);
                                  }}>
                                    <Eye size={14} />
                                  </Buttons>
                                  {(report.status === 'Pending Verification' || report.status === 'Send Back') && (
                                    <Buttons variant="outlined" size="small" onClick={() => {
                                      setProgressReportToEdit(report.id);
                                      setShowProgressModal(true);
                                    }}>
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

                {/* Team Reports Tab */}
                {activeTab === 'team-reports' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Team Progress Reports</h3>
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => {
                            setTeamReportToEdit(null);
                            setShowTeamReportModal(true);
                          }} 
                          className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-4 py-2 rounded-lg flex items-center shadow-md hover:shadow-lg transition-all duration-200"
                          style={{ background: '#0c1e74' }}
                        >
                          <Plus size={16} className="mr-2" />
                          Submit Team Report
                        </button>
                      </div>
                    </div>

                    {teamReportsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span className="ml-3 text-gray-600">Loading team reports...</span>
                      </div>
                    ) : (
                      <div className="overflow-x-auto shadow-sm border border-gray-200 rounded-xl">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Week</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Linked Tasks</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {teamReports.length === 0 ? (
                              <tr>
                                <td colSpan={8} className="px-6 py-12 text-center">
                                  <div className="flex flex-col items-center">
                                    <Users2 className="h-12 w-12 text-gray-400 mb-4" />
                                    <h4 className="text-lg font-semibold text-gray-700 mb-2">No Team Reports Yet</h4>
                                    <p className="text-sm text-gray-500 mb-6">You haven't submitted any team reports yet.</p>
                                    <button 
                                      onClick={() => {
                                        setTeamReportToEdit(null);
                                        setShowTeamReportModal(true);
                                      }} 
                                      className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-4 py-2 rounded-lg flex items-center transition-all duration-200"
                                      style={{ background: '#0c1e74' }}
                                    >
                                      <Plus size={16} className="mr-2" />
                                      Submit Your First Team Report
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              teamReports.map((report: any) => (
                                <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                      {report.week_start ? new Date(report.week_start).toLocaleDateString() : 'N/A'} - {report.week_end ? new Date(report.week_end).toLocaleDateString() : 'N/A'}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                    {report.team_name || '-'}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(report.status)} border`}>
                                      {report.status.replace('_', ' ')}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 max-w-sm">
                                    <div className="text-xs text-gray-600">
                                      {Array.isArray(report.progress_items) && report.progress_items.length > 0 ? (
                                        <div className="space-y-1">
                                          <div className="font-medium">{report.progress_items.length} linked</div>
                                          <div className="text-gray-500 truncate">
                                            {report.progress_items.slice(0, 2).map((it: any) => it.phase_name || it.name).join(', ')}
                                            {report.progress_items.length > 2 ? '…' : ''}
                                          </div>
                                        </div>
                                      ) : (
                                        '-'
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {report.created_at ? new Date(report.created_at).toLocaleDateString() : '-'}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex space-x-2">
                                      <Buttons variant="outlined" size="small" onClick={() => {
                                        setSelectedWeeklyReportId(report.reportId || report.id);
                                        setSelectedWeeklyReportType('team');
                                        setShowWeeklyReportDetails(true);
                                      }}>
                                        <Eye size={14} />
                                      </Buttons>
                                      {(report.status === 'Pending Verification' || report.status === 'Send Back') && (
                                        <Buttons variant="outlined" size="small" onClick={() => {
                                          setTeamReportToEdit(report.reportId || report.id);
                                          setShowTeamReportModal(true);
                                        }}>
                                          <Edit size={14} />
                                        </Buttons>
                                      )}
                                  {report.document_url && (
                                        <Buttons 
                                          variant="outlined" 
                                          size="small" 
                                          onClick={async () => {
                                            try {
                                              await studentWeeklyReportApi.downloadWeeklyReport(report.reportId || report.id);
                                            } catch (error) {
                                              console.error('Failed to download report:', error);
                                              alert('Failed to download report. Please try again.');
                                            }
                                          }}
                                          title="Download Report Document"
                                        >
                                      <Download size={14} />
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
                    )}
                  </div>
                )}

                {/* Announcements Tab */}
                {activeTab === 'announcements' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Announcements</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined">
                          <Filter size={16} className="mr-2" />
                          Filter
                        </Buttons>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {announcements.map((announcement) => (
                        <div key={announcement.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-4">
                              <div className={`p-2 rounded-lg ${
                                announcement.type === 'supervisor' ? 'bg-purple-100' : 'bg-orange-100'
                              }`}>
                                <Bell className={`h-5 w-5 ${
                                  announcement.type === 'supervisor' ? 'text-purple-600' : 'text-orange-600'
                                }`} />
                              </div>
                              <div>
                                <div className="flex items-center space-x-2 mb-2">
                                  <h4 className="font-semibold text-gray-900">{announcement.title}</h4>
                                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(announcement.priority)}`}>
                                    {announcement.priority}
                                  </span>
                                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    announcement.type === 'supervisor' ? 'bg-purple-100 text-purple-800' : 'bg-orange-100 text-orange-800'
                                  }`}>
                                    {announcement.type}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{announcement.content}</p>
                                <p className="text-xs text-gray-500">
                                  By {announcement.author} • {new Date(announcement.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Events Tab */}
                {activeTab === 'events' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Upcoming Events</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined">
                          <Filter size={16} className="mr-2" />
                          Filter
                        </Buttons>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {events.map((event) => (
                        <div key={event.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className={`p-2 rounded-lg ${
                                event.createdBy === 'supervisor' ? 'bg-purple-100' : 'bg-blue-100'
                              }`}>
                                <Calendar className={`h-5 w-5 ${
                                  event.createdBy === 'supervisor' ? 'text-purple-600' : 'text-blue-600'
                                }`} />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{event.title}</h4>
                                <p className="text-sm text-gray-600">
                                  {new Date(event.date).toLocaleDateString()} at {event.time}
                                </p>
                                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                  <span>Location: {event.location}</span>
                                  <span>•</span>
                                  <span>{event.attendees} attendees</span>
                                  <span>•</span>
                                  <span>Type: {event.type}</span>
                                </div>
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
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                event.createdBy === 'supervisor' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                              }`}>
                                {event.createdBy}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Team Members Tab */}
                {activeTab === 'team-members' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined">
                          <MessageCircle size={16} className="mr-2" />
                          Team Chat
                        </Buttons>
                      </div>
                    </div>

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
                          {members.students.length > 0 ? (
                            members.students.map((student: any, index: number) => (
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
                                  <button className="text-blue-600 hover:text-blue-800 font-medium mr-3">
                                    <MessageCircle size={16} className="inline" />
                                  </button>
                                  <button className="text-blue-600 hover:text-blue-800 font-medium">
                                    <Eye size={16} className="inline" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                No students in this cohort yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Mentors Tab */}
                {activeTab === 'mentors' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">My Assigned Mentors</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined">
                          <MessageCircle size={16} className="mr-2" />
                          Contact Mentor
                        </Buttons>
                      </div>
                    </div>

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
                          {members.mentors.length > 0 ? (
                            members.mentors.map((mentor: any, index: number) => (
                              <tr key={`mentor-${index}`} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                      <UserCheck className="h-5 w-5 text-blue-600" />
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
                                  <button className="text-blue-600 hover:text-blue-800 font-medium mr-3">
                                    <MessageCircle size={16} className="inline" />
                                  </button>
                                  <button className="text-blue-600 hover:text-blue-800 font-medium">
                                    <Calendar size={16} className="inline" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                No mentors assigned to this cohort yet.
                              </td>
                            </tr>
                          )}
                          {members.supervisors.length > 0 && (
                            <>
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
                                    <button className="text-blue-600 hover:text-blue-800 font-medium mr-3">
                                      <MessageCircle size={16} className="inline" />
                                    </button>
                                    <button className="text-blue-600 hover:text-blue-800 font-medium">
                                      <Calendar size={16} className="inline" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Feedback Tab */}
                {activeTab === 'feedback' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Mentor Feedback</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined" onClick={fetchMentorFeedback} disabled={mentorFeedbackLoading}>
                          <RefreshCw size={16} className={`mr-2 ${mentorFeedbackLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Buttons>
                        <Buttons variant="outlined" onClick={() => setShowFeedbackModal(true)}>
                          <Eye size={16} className="mr-2" />
                          View All Feedback
                        </Buttons>
                      </div>
                    </div>

                    {mentorFeedbackLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
                        <span className="ml-3 text-sm text-gray-600">Loading feedback...</span>
                      </div>
                    ) : mentorFeedback.length === 0 ? (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                        <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h4 className="text-lg font-semibold text-gray-900 mb-2">No Mentor Feedback Yet</h4>
                        <p className="text-sm text-gray-600">
                          Your mentors haven't provided feedback yet. Check back after they review your reports.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {mentorFeedback.map((feedback) => (
                          <div key={feedback.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                              <div className="flex items-start space-x-4 flex-1">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                  <MessageCircle className="h-5 w-5 text-blue-600" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <h4 className="font-semibold text-gray-900">{feedback.title}</h4>
                                    {feedback.rating && (
                                      <div className="flex items-center gap-1">
                                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                        <span className="text-sm font-semibold text-gray-700">{feedback.rating}/5</span>
                                      </div>
                                    )}
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(feedback.priority)}`}>
                                      {feedback.priority}
                                    </span>
                                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                      {feedback.type.replace('_', ' ')}
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-600 mb-2 whitespace-pre-wrap">{feedback.content}</p>
                                  {feedback.recommendation && (
                                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                                      <p className="text-xs font-medium text-blue-900 mb-1">Recommendations:</p>
                                      <p className="text-sm text-blue-800 whitespace-pre-wrap">{feedback.recommendation}</p>
                                    </div>
                                  )}
                                  <p className="text-xs text-gray-500 mt-3">
                                    By {feedback.mentorName} • {new Date(feedback.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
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

          {/* Modals */}
          {showProgressModal && (
            <StudentProgressSubmissionModal
              cohortId={(cohort?.cohort_id?.toString && cohort.cohort_id.toString()) || cohortId}
              reportId={progressReportToEdit || undefined}
              onClose={() => {
                setShowProgressModal(false);
                setProgressReportToEdit(null);
              }}
              onComplete={async (success) => {
                setShowProgressModal(false);
                setProgressReportToEdit(null);
                if (success) {
                  await handleProgressSubmission(success);
                }
              }}
            />
          )}

          {showTaskModal && (
            <StudentTaskViewModal
              tasks={tasks.map(t => ({
                id: t.id,
                title: t.title,
                description: t.description,
                dueDate: '',
                priority: t.priority,
                status: t.status,
                progress: t.progress,
                assignedBy: t.assignedTo,
                type: t.type,
              }))}
              onClose={() => setShowTaskModal(false)}
              onComplete={handleTaskView}
            />
          )}

          {showTaskUpdateModal && taskToUpdate && (
            <StudentTaskUpdateModal
              taskId={taskToUpdate.id}
              currentPhaseName={taskToUpdate.title}
              currentStatus={taskToUpdate.status.replace('_',' ').replace(/\b\w/g, c => c.toUpperCase())}
              onClose={() => { setShowTaskUpdateModal(false); setTaskToUpdate(null); }}
              onComplete={handleTaskUpdated}
            />
          )}

          {showFeedbackModal && (
            <StudentFeedbackViewModal
              feedback={mentorFeedback}
              onClose={() => setShowFeedbackModal(false)}
              onComplete={handleFeedbackView}
            />
          )}

          {showTeamTaskModal && (
            <StudentTeamTaskSubmissionModal
              cohortId={(cohort?.cohort_id?.toString && cohort.cohort_id.toString()) || cohortId}
              onClose={() => setShowTeamTaskModal(false)}
              onComplete={async (success) => {
                setShowTeamTaskModal(false);
                if (success) {
                  // refresh team tasks
                  try {
                    const numericCohortId = (cohort?.cohort_id) ? cohort.cohort_id : (parseInt(cohortId || '0') || undefined);
                    let res = await studentTeamProgressItemApi.getTeamProgressEntities();
                    if ((!res.success || !Array.isArray(res.data) || res.data.length === 0) && numericCohortId) {
                      res = await studentTeamProgressItemApi.getTeamProgressEntities({ cohort_id: numericCohortId });
                    }
                    if (res.success && Array.isArray(res.data)) {
                      const flattened: any[] = res.data.flatMap((entity: any) => Array.isArray(entity.items) ? entity.items : []);
                      const mapped: Task[] = flattened.map((item: any) => {
                        const statusRaw = (item.student_status || '').toString().toLowerCase();
                        const status = statusRaw.includes('progress') ? 'in_progress' : (statusRaw.includes('complete') ? 'completed' : 'pending');
                        const perf = Number(item.performance) || 0;
                        const progress = perf <= 1 ? Math.round(perf * 100) : Math.round(perf);
                        const assignedTo = item.assigned_to ? `${item.assigned_to.first_name || ''} ${item.assigned_to.last_name || ''}`.trim() : '';
                        const teamName = item.team_name || (item.team_id ? `Team ${item.team_id}` : 'Team');
                        return {
                          id: String(item.id),
                          title: item.phase_name || teamName,
                          description: item.phase_name || teamName,
                          verificationStatus: (item.verified_status || 'Pending Verification').toString(),
                          priority: 'medium',
                          status,
                          progress,
                          assignedTo,
                          type: (item.progress_type || '').toString().toLowerCase() || 'task',
                          teamId: item.team_id,
                          assignedToId: item.assigned_to?.id || item.assigned_to?.user_id,
                        };
                      });
                      setTeamTasks(mapped);
                      const avgTeam = mapped.length ? Math.round(mapped.reduce((sum, t) => sum + (t.progress || 0), 0) / mapped.length) : 0;
                      setTeamOverallProgress(avgTeam);
                    }
                  } catch (e) {
                    console.error('Failed to refresh team tasks', e);
                  }
                }
              }}
            />
          )}

          {showTeamTaskUpdateModal && teamTaskToUpdate && (
            <StudentTeamTaskUpdateModal
              itemId={teamTaskToUpdate.id}
              currentPhaseName={teamTaskToUpdate.title}
              currentStatus={teamTaskToUpdate.status.replace('_',' ').replace(/\b\w/g, c => c.toUpperCase())}
              currentProgressType={teamTaskToUpdate.type}
              onClose={() => { setShowTeamTaskUpdateModal(false); setTeamTaskToUpdate(null); }}
              onComplete={handleTeamTaskUpdated}
            />
          )}

          {showStudentTaskCreateModal && (
            <StudentProgressTaskSubmissionModal
              cohortId={(cohort?.cohort_id?.toString && cohort.cohort_id.toString()) || cohortId}
              onClose={() => setShowStudentTaskCreateModal(false)}
              onComplete={async (success) => {
                setShowStudentTaskCreateModal(false);
                if (success) {
                  await handleTaskUpdated(true);
                }
              }}
            />
          )}

          {showTeamReportModal && (
            <StudentTeamReportSubmissionModal
              cohortId={cohortId || (cohort?.cohort_id?.toString()) || ''}
              reportId={teamReportToEdit || undefined}
              onClose={() => {
                setShowTeamReportModal(false);
                setTeamReportToEdit(null);
              }}
              onComplete={async (success) => {
                setShowTeamReportModal(false);
                setTeamReportToEdit(null);
                if (success) {
                  await fetchTeamReports();
                }
              }}
            />
          )}

          {showWeeklyReportDetails && selectedWeeklyReportId !== null && (
            <StudentWeeklyReportDetailsModal
              reportId={selectedWeeklyReportId}
              reportType={selectedWeeklyReportType}
              onClose={() => { 
                setShowWeeklyReportDetails(false); 
                setSelectedWeeklyReportId(null);
                setSelectedWeeklyReportType(undefined);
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

        {/* Manage Progress Item Confirmation Modal */}
        {showManageProgressItemModal && manageProgressItemAction && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    manageProgressItemAction === 'delete' ? 'bg-red-100' : 'bg-yellow-100'
                  }`}>
                    {manageProgressItemAction === 'delete' ? (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    ) : (
                      <Archive className="h-5 w-5 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {manageProgressItemAction === 'delete' ? 'Delete Progress Item' : 
                       manageProgressItemAction === 'archive' ? 'Archive Progress Item' : 'Unarchive Progress Item'}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {manageProgressItemType === 'individual' ? 'Individual' : 'Team'} Progress Task
                    </p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4">
                <p className="text-gray-700 mb-4">
                  {manageProgressItemAction === 'delete' && (
                    <>Are you sure you want to <strong>permanently delete</strong> this progress item? This action cannot be undone.</>
                  )}
                  {manageProgressItemAction === 'archive' && (
                    <>Are you sure you want to archive this progress item? It will be hidden from the active tasks list.</>
                  )}
                  {manageProgressItemAction === 'unarchive' && (
                    <>Are you sure you want to unarchive this progress item? It will be restored to the active tasks list.</>
                  )}
                </p>
                {manageProgressItemAction === 'delete' && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-red-800">
                      <strong>Warning:</strong> This will permanently delete the progress item and cannot be undone.
                    </p>
                  </div>
                )}
              </div>
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end space-x-3">
                <Buttons 
                  onClick={() => {
                    setShowManageProgressItemModal(false);
                    setManageProgressItemAction(null);
                    setSelectedProgressItemIds([]);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                  disabled={managingProgressItem}
                >
                  Cancel
                </Buttons>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!managingProgressItem) {
                      confirmManageProgressItemAction();
                    }
                  }}
                  disabled={managingProgressItem}
                  className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                    managingProgressItem 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : manageProgressItemAction === 'delete' 
                        ? 'bg-red-600 hover:bg-red-700 cursor-pointer' 
                        : manageProgressItemAction === 'archive'
                          ? 'bg-yellow-600 hover:bg-yellow-700 cursor-pointer'
                          : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                  }`}
                >
                  {managingProgressItem ? 'Processing...' : 
                   manageProgressItemAction === 'delete' ? 'Delete Permanently' :
                   manageProgressItemAction === 'archive' ? 'Archive' : 'Unarchive'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg ${
            toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
            <div className="flex items-center space-x-2">
              {toast.type === 'success' ? (
                <CheckCircle size={20} />
              ) : (
                <AlertTriangle size={20} />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}
      </DashboardLayout>
    </ProfileCompletionGuard>
  </ProtectedRoute>
  );
}
