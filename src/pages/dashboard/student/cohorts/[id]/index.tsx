import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../../components/guards/ProfileCompletionGuard';
import { fetchCohortById, getCohortMembers } from '../../../../../lib/api/cohorts';
import { CohortAPI } from '../../../../../lib/api/cohorts';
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

  const [progressReports, setProgressReports] = useState([
    {
      id: '1',
      title: 'Week 4 Progress Report',
      status: 'submitted',
      submittedAt: '2024-02-12',
      grade: 'A',
      feedback: 'Excellent progress on the machine learning implementation. The code quality is good and the documentation is thorough.',
      mentorName: 'Dr. Sarah Chen',
      needsResubmission: false
    },
    {
      id: '2',
      title: 'Week 3 Progress Report',
      status: 'submitted',
      submittedAt: '2024-02-05',
      grade: 'B+',
      feedback: 'Good progress overall. Consider adding more test cases and improving the error handling.',
      mentorName: 'Dr. Sarah Chen',
      needsResubmission: false
    },
    {
      id: '3',
      title: 'Week 5 Progress Report',
      status: 'draft',
      submittedAt: null,
      grade: null,
      feedback: null,
      mentorName: 'Dr. Sarah Chen',
      needsResubmission: false
    }
  ]);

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
    }
  }, [cohortId]);

  const fetchCohortData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch cohort details
      const cohortData = await fetchCohortById(cohortId);
      setCohort(cohortData);

      // Fetch cohort members
      const membersData = await getCohortMembers(cohortId);
      setMembers(membersData);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cohort data');
      console.error('Error fetching cohort data:', err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'tasks', label: 'My Tasks', icon: ClipboardList },
    { id: 'progress-reports', label: 'Progress Reports', icon: FileText },
    { id: 'announcements', label: 'Announcements', icon: Bell },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'team-members', label: 'Team Members', icon: Users2 },
    { id: 'mentors', label: 'My Mentors', icon: UserCheck },
    { id: 'feedback', label: 'Mentor Feedback', icon: MessageCircle }
  ];

  const handleProgressSubmission = (success: boolean) => {
    if (success) {
      console.log('Progress report submitted successfully');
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
          <div className="space-y-6 p-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{cohort.name}</h1>
                  <p className="text-gray-600 mt-1">{cohort.description}</p>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                    <span>Start: {new Date(cohort.start_date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>End: {new Date(cohort.end_date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{assignedMentors.length} Mentor(s)</span>
                    <span>•</span>
                    <span>{teamMembers.length} Team Members</span>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <Buttons onClick={() => setShowProgressModal(true)}>
                    <Plus size={16} className="mr-2" />
                    Submit Progress Report
                  </Buttons>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <ClipboardList className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                    <p className="text-2xl font-bold text-gray-900">{tasks.filter(t => t.status === 'in_progress' || t.status === 'pending').length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <FileText className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Reports Submitted</p>
                    <p className="text-2xl font-bold text-gray-900">{progressReports.filter(r => r.status === 'submitted').length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Bell className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">New Announcements</p>
                    <p className="text-2xl font-bold text-gray-900">{announcements.filter(a => new Date(a.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Avg Grade</p>
                    <p className="text-2xl font-bold text-gray-900">A-</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6 overflow-x-auto">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                          activeTab === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon size={16} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">My Progress</h3>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Overall Progress</span>
                            <span className="text-sm font-medium text-gray-900">75%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Completed Tasks:</span>
                              <span className="ml-2 font-medium">{tasks.filter(t => t.status === 'completed').length}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Pending Tasks:</span>
                              <span className="ml-2 font-medium">{tasks.filter(t => t.status === 'pending').length}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">Progress report submitted</span>
                            <span className="text-xs text-gray-400">2 hours ago</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">Task completed: Literature Review</span>
                            <span className="text-xs text-gray-400">1 day ago</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">New announcement received</span>
                            <span className="text-xs text-gray-400">2 days ago</span>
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
                        <div key={task.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <ClipboardList className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{task.title}</h4>
                                <p className="text-sm text-gray-600">{task.description}</p>
                                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                  <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                  <span>•</span>
                                  <span>Assigned by: {task.assignedBy}</span>
                                  <span>•</span>
                                  <span>Type: {task.type}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(task.priority)}`}>
                                {task.priority}
                              </span>
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(task.status)}`}>
                                {task.status.replace('_', ' ')}
                              </span>
                              <div className="text-right">
                                <div className="text-sm text-gray-600">Progress</div>
                                <div className="text-sm font-medium">{task.progress}%</div>
                              </div>
                            </div>
                          </div>
                          {task.progress > 0 && (
                            <div className="mt-4">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full" 
                                  style={{ width: `${task.progress}%` }}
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
                        <Buttons onClick={() => setShowProgressModal(true)}>
                          <Plus size={16} className="mr-2" />
                          Submit New Report
                        </Buttons>
                        <Buttons variant="outlined">
                          <Download size={16} className="mr-2" />
                          Export
                        </Buttons>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {progressReports.map((report) => (
                        <div key={report.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="p-2 bg-green-100 rounded-lg">
                                <FileText className="h-5 w-5 text-green-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{report.title}</h4>
                                <p className="text-sm text-gray-600">Mentor: {report.mentorName}</p>
                                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                  {report.submittedAt && (
                                    <>
                                      <span>Submitted: {new Date(report.submittedAt).toLocaleDateString()}</span>
                                      <span>•</span>
                                    </>
                                  )}
                                  <span>Status: {report.status}</span>
                                  {report.grade && (
                                    <>
                                      <span>•</span>
                                      <span>Grade: {report.grade}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(report.status)}`}>
                                {report.status}
                              </span>
                              {report.grade && (
                                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                  {report.grade}
                                </span>
                              )}
                              <Buttons variant="outlined" size="small">
                                <Eye size={14} />
                              </Buttons>
                            </div>
                          </div>
                          {report.feedback && (
                            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                              <h5 className="text-sm font-medium text-gray-700 mb-1">Mentor Feedback:</h5>
                              <p className="text-sm text-gray-600">{report.feedback}</p>
                            </div>
                          )}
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {teamMembers.map((member) => (
                        <div key={member.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center space-x-3 mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                              <Users className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{member.name}</h4>
                              <p className="text-sm text-gray-600">{member.role}</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Progress</span>
                              <span className="text-sm font-medium">{member.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-600 h-2 rounded-full" 
                                style={{ width: `${member.progress}%` }}
                              ></div>
                            </div>
                            <div className="text-sm text-gray-600">
                              <p>{member.specialization}</p>
                              <p>{member.yearOfStudy}</p>
                            </div>
                            <div className="flex space-x-2 pt-2">
                              <Buttons variant="outlined" size="small">
                                <MessageCircle size={14} />
                              </Buttons>
                              <Buttons variant="outlined" size="small">
                                <Eye size={14} />
                              </Buttons>
                            </div>
                          </div>
                        </div>
                      ))}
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {assignedMentors.map((mentor) => (
                        <div key={mentor.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center space-x-3 mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <UserCheck className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{mentor.name}</h4>
                              <p className="text-sm text-gray-600">{mentor.specialization}</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="text-sm text-gray-600">
                              <p>Department: {mentor.department}</p>
                              <p>Experience: {mentor.experience}</p>
                              <p>Last Contact: {new Date(mentor.lastContact).toLocaleDateString()}</p>
                            </div>
                            <div className="flex space-x-2 pt-2">
                              <Buttons variant="outlined" size="small">
                                <MessageCircle size={14} />
                              </Buttons>
                              <Buttons variant="outlined" size="small">
                                <Calendar size={14} />
                              </Buttons>
                            </div>
                          </div>
                        </div>
                      ))}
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
