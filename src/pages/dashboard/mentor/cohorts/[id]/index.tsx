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
  Target
} from 'lucide-react';
import { Buttons } from '../../../../../components/buttons/index';

// Import modal components
import MentorEventCreationModal from '../../../../../components/modals/mentor/MentorEventCreationModal';
import MentorAnnouncementModal from '../../../../../components/modals/mentor/MentorAnnouncementModal';
import MentorFeedbackModal from '../../../../../components/modals/mentor/MentorFeedbackModal';

interface MentorCohortDetailsPageProps {}

export default function MentorCohortDetailsPage({}: MentorCohortDetailsPageProps) {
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
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal states
  const [showEventModal, setShowEventModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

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

  const [progressReports, setProgressReports] = useState([
    {
      id: '1',
      studentName: 'Alice Johnson',
      title: 'Week 4 Progress Report',
      status: 'submitted',
      submittedAt: '2024-02-12',
      feedback: null,
      grade: null,
      needsFeedback: true
    },
    {
      id: '2',
      studentName: 'Bob Smith',
      title: 'Week 4 Progress Report',
      status: 'reviewed',
      submittedAt: '2024-02-10',
      feedback: 'Good progress on the machine learning implementation. Consider adding more test cases.',
      grade: 'B+',
      needsFeedback: false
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
    { id: 'assigned-students', label: 'My Students', icon: Users },
    { id: 'assigned-teams', label: 'My Teams', icon: Users2 },
    { id: 'progress-reports', label: 'Progress Reports', icon: FileText },
    { id: 'my-events', label: 'My Events', icon: Calendar },
    { id: 'my-announcements', label: 'My Announcements', icon: Bell },
    { id: 'supervisor-content', label: 'Supervisor Content', icon: Target }
  ];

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
    }
    setShowFeedbackModal(false);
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
                    <span>{assignedStudents.length} Assigned Students</span>
                    <span>•</span>
                    <span>{assignedTeams.length} Assigned Teams</span>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <Buttons variant="outlined" onClick={() => setShowEventModal(true)}>
                    <Calendar size={16} className="mr-2" />
                    Create Event
                  </Buttons>
                  <Buttons variant="outlined" onClick={() => setShowAnnouncementModal(true)}>
                    <Bell size={16} className="mr-2" />
                    Announcement
                  </Buttons>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Assigned Students</p>
                    <p className="text-2xl font-bold text-gray-900">{assignedStudents.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Users2 className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Assigned Teams</p>
                    <p className="text-2xl font-bold text-gray-900">{assignedTeams.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <FileText className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pending Feedback</p>
                    <p className="text-2xl font-bold text-gray-900">{progressReports.filter(r => r.needsFeedback).length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Avg Progress</p>
                    <p className="text-2xl font-bold text-gray-900">{Math.round(assignedStudents.reduce((acc, s) => acc + s.progress, 0) / assignedStudents.length)}%</p>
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

                {/* Assigned Students Tab */}
                {activeTab === 'assigned-students' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">My Assigned Students</h3>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {assignedStudents.map((student) => (
                        <div key={student.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center space-x-3 mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                              <Users className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{student.name}</h4>
                              <p className="text-sm text-gray-600">{student.specialization}</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Progress</span>
                              <span className="text-sm font-medium">{student.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-600 h-2 rounded-full" 
                                style={{ width: `${student.progress}%` }}
                              ></div>
                            </div>
                            <div className="text-sm text-gray-600">
                              <p>Year: {student.yearOfStudy}</p>
                              <p>Last Submission: {new Date(student.lastSubmission).toLocaleDateString()}</p>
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

                {/* Assigned Teams Tab */}
                {activeTab === 'assigned-teams' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">My Assigned Teams</h3>
                      <Buttons>
                        <Plus size={16} className="mr-2" />
                        Create Team
                      </Buttons>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {assignedTeams.map((team) => (
                        <div key={team.id} className="bg-white border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold text-gray-900">{team.name}</h4>
                            <div className="flex space-x-2">
                              <Buttons variant="outlined" size="small">
                                <Edit size={14} />
                              </Buttons>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm text-gray-600">Members: {team.members.join(', ')}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">Progress</span>
                              <span className="text-sm font-medium">{team.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${team.progress}%` }}
                              ></div>
                            </div>
                            <div className="text-sm text-gray-600">
                              <p>Created: {new Date(team.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Progress Reports Tab */}
                {activeTab === 'progress-reports' && (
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Feedback</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {progressReports.map((report) => (
                            <tr key={report.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {report.studentName}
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
                                {report.feedback ? (
                                  <span className="text-green-600">Provided</span>
                                ) : (
                                  <span className="text-red-600">Pending</span>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <Buttons variant="outlined" size="small" onClick={() => setShowFeedbackModal(true)}>
                                    <Eye size={14} />
                                  </Buttons>
                                  {report.needsFeedback && (
                                    <Buttons variant="outlined" size="small">
                                      <MessageCircle size={14} />
                                    </Buttons>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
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

                {/* Supervisor Content Tab */}
                {activeTab === 'supervisor-content' && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900">Supervisor Events & Announcements</h3>
                    
                    {/* Supervisor Events */}
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h4 className="text-md font-semibold text-gray-900 mb-4">Supervisor Events</h4>
                      <div className="space-y-4">
                        {supervisorEvents.map((event) => (
                          <div key={event.id} className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center space-x-4">
                              <div className="p-2 bg-purple-100 rounded-lg">
                                <Calendar className="h-5 w-5 text-purple-600" />
                              </div>
                              <div>
                                <h5 className="font-semibold text-gray-900">{event.title}</h5>
                                <p className="text-sm text-gray-600">
                                  {new Date(event.date).toLocaleDateString()} at {event.time}
                                </p>
                                <p className="text-sm text-gray-500">{event.attendees} attendees</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Supervisor Announcements */}
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h4 className="text-md font-semibold text-gray-900 mb-4">Supervisor Announcements</h4>
                      <div className="space-y-4">
                        {supervisorAnnouncements.map((announcement) => (
                          <div key={announcement.id} className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start space-x-4">
                              <div className="p-2 bg-purple-100 rounded-lg">
                                <Bell className="h-5 w-5 text-purple-600" />
                              </div>
                              <div>
                                <div className="flex items-center space-x-2 mb-2">
                                  <h5 className="font-semibold text-gray-900">{announcement.title}</h5>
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
                          </div>
                        ))}
                      </div>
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

          {showFeedbackModal && (
            <MentorFeedbackModal
              report={progressReports[0]}
              onClose={() => setShowFeedbackModal(false)}
              onComplete={handleFeedbackSubmission}
            />
          )}
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}
