import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../../components/guards/ProfileCompletionGuard';
import { fetchStudentCohortsByID } from '../../../../../lib/api/cohorts';
import { CohortAPI } from '../../../../../lib/api/cohorts';
import { studentWeeklyReportApi } from '../../../../../lib/api/reports';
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
  Send
} from 'lucide-react';
import { Buttons } from '../../../../../components/buttons/index';

// Import modal components
import StudentProgressSubmissionModal from '../../../../../components/modals/student/StudentProgressSubmissionModal';
import StudentTaskViewModal from '../../../../../components/modals/student/StudentTaskViewModal';
import StudentFeedbackViewModal from '../../../../../components/modals/student/StudentFeedbackViewModal';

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
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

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

  const [tasks, setTasks] = useState([
    {
      id: '1',
      title: 'Complete Literature Review',
      description: 'Research and document relevant papers for the machine learning project',
      dueDate: '2024-02-20',
      priority: 'high',
      status: 'in_progress',
      progress: 60,
      assignedBy: 'Dr. Sarah Chen',
      type: 'research'
    },
    {
      id: '2',
      title: 'Implement Core Algorithm',
      description: 'Develop the main machine learning algorithm based on research findings',
      dueDate: '2024-02-25',
      priority: 'medium',
      status: 'pending',
      progress: 0,
      assignedBy: 'Dr. Sarah Chen',
      type: 'development'
    },
    {
      id: '3',
      title: 'Write Progress Report',
      description: 'Submit weekly progress report documenting completed work',
      dueDate: '2024-02-15',
      priority: 'high',
      status: 'completed',
      progress: 100,
      assignedBy: 'Dr. Sarah Chen',
      type: 'report'
    }
  ]);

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

  const [mentorFeedback, setMentorFeedback] = useState([
    {
      id: '1',
      title: 'Code Review Feedback',
      content: 'Your implementation looks good overall. Here are some suggestions for improvement: 1. Add more error handling, 2. Consider using async/await instead of promises, 3. Add unit tests for the new functions.',
      mentorName: 'Dr. Sarah Chen',
      createdAt: '2024-02-14',
      type: 'code_review',
      priority: 'medium'
    },
    {
      id: '2',
      title: 'Project Direction Feedback',
      content: 'Great work on the literature review! I suggest focusing more on the practical implementation aspects in your next phase. Consider implementing a simple prototype first before the full system.',
      mentorName: 'Dr. Sarah Chen',
      createdAt: '2024-02-10',
      type: 'project_guidance',
      priority: 'high'
    }
  ]);

  useEffect(() => {
    if (cohortId) {
      fetchCohortData();
      fetchWeeklyReports();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cohortId]);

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
        { id: 'progress-reports', label: 'Progress Reports', icon: FileText }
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
        { id: 'mentors', label: 'My Mentors', icon: UserCheck },
        { id: 'feedback', label: 'Mentor Feedback', icon: MessageCircle }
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
                    Submit Progress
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
                                  ? 'border-blue-500 text-blue-700 bg-blue-50 font-bold'
                                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              <Icon size={16} />
                              <span>{tab.label}</span>
                              {activeTab === tab.id && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: '#0c1e74' }} />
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
                              <span className="text-2xl font-bold" style={{ color: '#0c1e74' }}>75%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                              <div className="h-3 rounded-full transition-all duration-500" style={{ width: '75%', backgroundColor: '#0c1e74' }}></div>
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
                      <h3 className="text-lg font-semibold text-gray-900">My Tasks</h3>
                      <div className="flex space-x-3">
                        <Buttons variant="outlined">
                          <Filter size={16} className="mr-2" />
                          Filter
                        </Buttons>
                        <Buttons variant="outlined" onClick={() => setShowTaskModal(true)}>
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
                                    <Calendar size={12} />
                                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                  </div>
                                  <span>•</span>
                                  <span>Assigned by: {task.assignedBy}</span>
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
                            </div>
                          </div>
                          {task.progress > 0 && (
                              <div className="space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                  <span className="text-gray-600 font-medium">Progress</span>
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

                {/* Progress Reports Tab */}
                {activeTab === 'progress-reports' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">My Progress Reports</h3>
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => setShowProgressModal(true)} 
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Work Done</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned Work</th>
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
                                    onClick={() => setShowProgressModal(true)} 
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
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(report.status)} border`}>
                                  {report.status.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="px-6 py-4 max-w-xs">
                                <div className="text-sm text-gray-600 truncate" title={report.work_done}>
                                  {report.work_done || 'N/A'}
                                </div>
                              </td>
                              <td className="px-6 py-4 max-w-xs">
                                <div className="text-sm text-gray-600 truncate" title={report.planned_work}>
                                  {report.planned_work || 'N/A'}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {report.submittedAt ? new Date(report.submittedAt).toLocaleDateString() : '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <Buttons variant="outlined" size="small" onClick={() => {
                                    // View report details
                                    setShowProgressModal(true);
                                  }}>
                                    <Eye size={14} />
                                  </Buttons>
                                  {report.document_url && (
                                    <Buttons variant="outlined" size="small" onClick={() => window.open(report.document_url, '_blank')}>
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
                        <Buttons variant="outlined" onClick={() => setShowFeedbackModal(true)}>
                          <Eye size={16} className="mr-2" />
                          View All Feedback
                        </Buttons>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {mentorFeedback.map((feedback) => (
                        <div key={feedback.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-4">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <MessageCircle className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <div className="flex items-center space-x-2 mb-2">
                                  <h4 className="font-semibold text-gray-900">{feedback.title}</h4>
                                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(feedback.priority)}`}>
                                    {feedback.priority}
                                  </span>
                                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                    {feedback.type.replace('_', ' ')}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{feedback.content}</p>
                                <p className="text-xs text-gray-500">
                                  By {feedback.mentorName} • {new Date(feedback.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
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
          {showProgressModal && (
            <StudentProgressSubmissionModal
              cohortId={cohortId}
              onClose={() => setShowProgressModal(false)}
              onComplete={handleProgressSubmission}
            />
          )}

          {showTaskModal && (
            <StudentTaskViewModal
              tasks={tasks}
              onClose={() => setShowTaskModal(false)}
              onComplete={handleTaskView}
            />
          )}

          {showFeedbackModal && (
            <StudentFeedbackViewModal
              feedback={mentorFeedback}
              onClose={() => setShowFeedbackModal(false)}
              onComplete={handleFeedbackView}
            />
          )}
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}
