import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import DashboardLayout from '../../../../layouts/DashboardLayout';
import RoleRedirect from '../../../../guards/RoleRedirect';
import { ProgressSubmissionForReview } from '../../../../types/supervisorReview';
import { 
  Search, 
  Filter, 
  Calendar, 
  User, 
  BookOpen, 
  Target, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Eye,
  ChevronDown,
  ChevronUp,
  Users,
  FileText,
  Star
} from 'lucide-react';

interface CohortGroup {
  cohortId: string;
  cohortName: string;
  submissions: ProgressSubmissionForReview[];
}

export default function SupervisorReviewsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [cohortGroups, setCohortGroups] = useState<CohortGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'submitted' | 'under_review' | 'approved' | 'needs_revision'>('all');
  const [cohortFilter, setCohortFilter] = useState<string>('all');
  const [expandedCohorts, setExpandedCohorts] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<'date' | 'student' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      // Mock data - replace with actual API call
      const mockSubmissions: ProgressSubmissionForReview[] = [
        {
          id: 'sub-1',
          studentId: 'student-123',
          studentName: 'Alice Johnson',
          studentEmail: 'alice.johnson@student.edu',
          cohortId: 'cohort-2024-cs',
          cohortName: 'Computer Science 2024',
          submittedAt: '2024-03-15T10:30:00Z',
          status: 'submitted',
          academicProgress: {
            coursesCompleted: 8,
            totalCourses: 12,
            gpa: 3.8,
            currentSemester: 'Fall 2024',
            academicChallenges: 'Balancing coursework with project work...',
            academicGoals: 'Complete remaining courses with high grades...'
          },
          projectProgress: {
            projectTitle: 'AI-Powered Learning Management System',
            projectDescription: 'Developing an intelligent system...',
            milestonesCompleted: 4,
            totalMilestones: 6,
            currentPhase: 'development',
            challenges: 'Integrating multiple AI models...',
            nextSteps: 'Complete user interface development...',
            deliverables: 'System architecture document...'
          },
          skillsDevelopment: {
            technicalSkills: 'Python, React, Node.js, Machine Learning...',
            softSkills: 'Project Management, Team Collaboration...',
            newSkillsLearned: 'Advanced React patterns...',
            skillsToImprove: 'Database optimization...',
            certifications: 'AWS Cloud Practitioner...'
          },
          mentorship: {
            mentorFeedback: 'Alice shows excellent progress...',
            mentorRating: 4,
            collaborationWithPeers: 'Active participant in group projects...',
            leadershipOpportunities: 'Led the frontend development team...',
            networkingEvents: 'Attended 3 tech meetups...'
          },
          personalDevelopment: {
            timeManagement: 4,
            workLifeBalance: 3,
            stressLevel: 3,
            personalGoals: 'Improve work-life balance...',
            personalChallenges: 'Sometimes overcommitting to projects...',
            achievements: 'Completed 2 side projects...'
          },
          futurePlanning: {
            careerGoals: 'Become a full-stack developer...',
            internshipPlans: 'Applied to 8 companies...',
            furtherEducation: 'Considering Master\'s in Computer Science...',
            skillDevelopmentPlan: 'Learn advanced ML algorithms...'
          }
        },
        {
          id: 'sub-2',
          studentId: 'student-456',
          studentName: 'Bob Smith',
          studentEmail: 'bob.smith@student.edu',
          cohortId: 'cohort-2024-cs',
          cohortName: 'Computer Science 2024',
          submittedAt: '2024-03-14T14:20:00Z',
          status: 'under_review',
          academicProgress: {
            coursesCompleted: 6,
            totalCourses: 12,
            gpa: 3.5,
            currentSemester: 'Fall 2024',
            academicChallenges: 'Struggling with advanced algorithms...',
            academicGoals: 'Improve understanding of data structures...'
          },
          projectProgress: {
            projectTitle: 'Blockchain-based Voting System',
            projectDescription: 'Creating a secure and transparent voting platform...',
            milestonesCompleted: 2,
            totalMilestones: 5,
            currentPhase: 'planning',
            challenges: 'Understanding blockchain consensus mechanisms...',
            nextSteps: 'Complete system design and architecture...',
            deliverables: 'Project proposal, system design document...'
          },
          skillsDevelopment: {
            technicalSkills: 'JavaScript, Solidity, Web3, Node.js...',
            softSkills: 'Problem Solving, Critical Thinking...',
            newSkillsLearned: 'Blockchain development, Smart contracts...',
            skillsToImprove: 'Algorithm design, System architecture...',
            certifications: 'Blockchain Developer Certificate (in progress)...'
          },
          mentorship: {
            mentorFeedback: 'Bob is making good progress but needs more guidance...',
            mentorRating: 3,
            collaborationWithPeers: 'Participates in study groups...',
            leadershipOpportunities: 'Assists other students with coding...',
            networkingEvents: 'Attended 2 blockchain meetups...'
          },
          personalDevelopment: {
            timeManagement: 3,
            workLifeBalance: 4,
            stressLevel: 2,
            personalGoals: 'Better time management for studies...',
            personalChallenges: 'Difficulty focusing on complex topics...',
            achievements: 'Completed 1 side project, improved grades...'
          },
          futurePlanning: {
            careerGoals: 'Become a blockchain developer...',
            internshipPlans: 'Looking for blockchain startup internships...',
            furtherEducation: 'Considering specialized blockchain courses...',
            skillDevelopmentPlan: 'Master Solidity and smart contract security...'
          }
        },
        {
          id: 'sub-3',
          studentId: 'student-789',
          studentName: 'Carol Davis',
          studentEmail: 'carol.davis@student.edu',
          cohortId: 'cohort-2024-eng',
          cohortName: 'Engineering 2024',
          submittedAt: '2024-03-13T09:15:00Z',
          status: 'approved',
          academicProgress: {
            coursesCompleted: 10,
            totalCourses: 12,
            gpa: 3.9,
            currentSemester: 'Fall 2024',
            academicChallenges: 'Managing multiple project deadlines...',
            academicGoals: 'Complete final year with distinction...'
          },
          projectProgress: {
            projectTitle: 'IoT-based Smart Agriculture System',
            projectDescription: 'Developing sensors and automation for farming...',
            milestonesCompleted: 5,
            totalMilestones: 6,
            currentPhase: 'testing',
            challenges: 'Integrating multiple sensor types...',
            nextSteps: 'Complete field testing and optimization...',
            deliverables: 'Working prototype, test results, documentation...'
          },
          skillsDevelopment: {
            technicalSkills: 'Arduino, Raspberry Pi, Python, IoT protocols...',
            softSkills: 'Project Management, Leadership, Communication...',
            newSkillsLearned: 'IoT development, Sensor integration...',
            skillsToImprove: 'Advanced electronics, Machine learning...',
            certifications: 'IoT Developer Certificate, Arduino Certification...'
          },
          mentorship: {
            mentorFeedback: 'Carol demonstrates exceptional leadership...',
            mentorRating: 5,
            collaborationWithPeers: 'Leads team projects effectively...',
            leadershipOpportunities: 'Project team leader, peer mentor...',
            networkingEvents: 'Presented at 2 engineering conferences...'
          },
          personalDevelopment: {
            timeManagement: 5,
            workLifeBalance: 4,
            stressLevel: 2,
            personalGoals: 'Maintain work-life balance...',
            personalChallenges: 'Managing multiple responsibilities...',
            achievements: 'Led 3 successful projects, maintained high GPA...'
          },
          futurePlanning: {
            careerGoals: 'Become an IoT solutions architect...',
            internshipPlans: 'Accepted internship at tech company...',
            furtherEducation: 'Master\'s in Electrical Engineering...',
            skillDevelopmentPlan: 'Advanced IoT protocols, AI integration...'
          }
        },
        {
          id: 'sub-4',
          studentId: 'student-321',
          studentName: 'David Wilson',
          studentEmail: 'david.wilson@student.edu',
          cohortId: 'cohort-2024-eng',
          cohortName: 'Engineering 2024',
          submittedAt: '2024-03-12T16:45:00Z',
          status: 'needs_revision',
          academicProgress: {
            coursesCompleted: 7,
            totalCourses: 12,
            gpa: 3.2,
            currentSemester: 'Fall 2024',
            academicChallenges: 'Difficulty with advanced mathematics...',
            academicGoals: 'Improve mathematical foundation...'
          },
          projectProgress: {
            projectTitle: 'Renewable Energy Monitoring System',
            projectDescription: 'Tracking solar panel efficiency and energy output...',
            milestonesCompleted: 3,
            totalMilestones: 6,
            currentPhase: 'development',
            challenges: 'Complex data analysis algorithms...',
            nextSteps: 'Implement data visualization features...',
            deliverables: 'Data collection system, basic analytics...'
          },
          skillsDevelopment: {
            technicalSkills: 'Python, Data Analysis, SQL, MATLAB...',
            softSkills: 'Analytical Thinking, Problem Solving...',
            newSkillsLearned: 'Data visualization, Statistical analysis...',
            skillsToImprove: 'Advanced mathematics, Algorithm design...',
            certifications: 'Data Analysis Certificate (in progress)...'
          },
          mentorship: {
            mentorFeedback: 'David needs more support with technical concepts...',
            mentorRating: 2,
            collaborationWithPeers: 'Works well in study groups...',
            leadershipOpportunities: 'Assists with data analysis...',
            networkingEvents: 'Attended 1 renewable energy conference...'
          },
          personalDevelopment: {
            timeManagement: 2,
            workLifeBalance: 3,
            stressLevel: 4,
            personalGoals: 'Better study habits and time management...',
            personalChallenges: 'Procrastination and focus issues...',
            achievements: 'Improved project organization...'
          },
          futurePlanning: {
            careerGoals: 'Become a renewable energy analyst...',
            internshipPlans: 'Looking for energy sector internships...',
            furtherEducation: 'Master\'s in Environmental Engineering...',
            skillDevelopmentPlan: 'Advanced data analysis, Energy systems...'
          }
        }
      ];

      // Group submissions by cohort
      const grouped = mockSubmissions.reduce((acc, submission) => {
        const existingGroup = acc.find(group => group.cohortId === submission.cohortId);
        if (existingGroup) {
          existingGroup.submissions.push(submission);
        } else {
          acc.push({
            cohortId: submission.cohortId,
            cohortName: submission.cohortName,
            submissions: [submission]
          });
        }
        return acc;
      }, [] as CohortGroup[]);

      // Sort cohorts by name
      grouped.sort((a, b) => a.cohortName.localeCompare(b.cohortName));

      setCohortGroups(grouped);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCohort = (cohortId: string) => {
    setExpandedCohorts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cohortId)) {
        newSet.delete(cohortId);
      } else {
        newSet.add(cohortId);
      }
      return newSet;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'needs_revision': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted': return <Clock size={16} />;
      case 'under_review': return <Eye size={16} />;
      case 'approved': return <CheckCircle size={16} />;
      case 'needs_revision': return <AlertCircle size={16} />;
      default: return <FileText size={16} />;
    }
  };

  const filteredCohorts = cohortGroups.filter(cohort => {
    if (cohortFilter !== 'all' && cohort.cohortId !== cohortFilter) return false;
    return true;
  });

  const filteredSubmissions = (submissions: ProgressSubmissionForReview[]) => {
    return submissions.filter(submission => {
      const matchesSearch = 
        submission.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.projectProgress.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.cohortName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || submission.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  };

  const sortSubmissions = (submissions: ProgressSubmissionForReview[]) => {
    return [...submissions].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
          break;
        case 'student':
          comparison = a.studentName.localeCompare(b.studentName);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  };

  if (loading) {
    return (
      <RoleRedirect allowedRoles={["supervisor"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  return (
    <RoleRedirect allowedRoles={["supervisor"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50">
          {/* Page Header */}
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Progress Reviews</h1>
                  <p className="mt-2 text-lg text-gray-600">
                    Review student progress submissions by cohort
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-500">
                    <Users size={16} className="inline mr-1" />
                    {cohortGroups.length} Cohorts
                  </div>
                  <div className="text-sm text-gray-500">
                    <FileText size={16} className="inline mr-1" />
                    {cohortGroups.reduce((total, cohort) => total + cohort.submissions.length, 0)} Submissions
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <div className="relative">
                    <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by student name, project title, or cohort..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <div className="flex gap-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="approved">Approved</option>
                    <option value="needs_revision">Needs Revision</option>
                  </select>

                  <select
                    value={cohortFilter}
                    onChange={(e) => setCohortFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Cohorts</option>
                    {cohortGroups.map(cohort => (
                      <option key={cohort.cohortId} value={cohort.cohortId}>
                        {cohort.cohortName}
                      </option>
                    ))}
                  </select>

                  <select
                    value={`${sortBy}-${sortOrder}`}
                    onChange={(e) => {
                      const [field, order] = e.target.value.split('-');
                      setSortBy(field as any);
                      setSortOrder(order as any);
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="date-desc">Newest First</option>
                    <option value="date-asc">Oldest First</option>
                    <option value="student-asc">Student A-Z</option>
                    <option value="student-desc">Student Z-A</option>
                    <option value="status-asc">Status A-Z</option>
                    <option value="status-desc">Status Z-A</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Cohorts List */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="space-y-6">
              {filteredCohorts.map((cohort) => {
                const filteredSubs = filteredSubmissions(cohort.submissions);
                const sortedSubs = sortSubmissions(filteredSubs);
                const isExpanded = expandedCohorts.has(cohort.cohortId);

                if (sortedSubs.length === 0) return null;

                return (
                  <div key={cohort.cohortId} className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    {/* Cohort Header */}
                    <div 
                      className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => toggleCohort(cohort.cohortId)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <BookOpen size={24} className="text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900">
                              {cohort.cohortName}
                            </h3>
                            <p className="text-gray-600">
                              {sortedSubs.length} submission{sortedSubs.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-sm text-gray-500">
                            {sortedSubs.filter(s => s.status === 'submitted').length} New
                          </div>
                          <div className="text-sm text-gray-500">
                            {sortedSubs.filter(s => s.status === 'under_review').length} In Review
                          </div>
                          <div className="text-sm text-gray-500">
                            {sortedSubs.filter(s => s.status === 'approved').length} Approved
                          </div>
                          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                      </div>
                    </div>

                    {/* Submissions List */}
                    {isExpanded && (
                      <div className="border-t border-gray-200">
                        <div className="divide-y divide-gray-200">
                          {sortedSubs.map((submission) => (
                            <div key={submission.id} className="p-6 hover:bg-gray-50 transition-colors">
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-4 mb-3">
                                    <div className="flex items-center gap-2">
                                      <User size={16} className="text-gray-500" />
                                      <span className="font-medium text-gray-900">
                                        {submission.studentName}
                                      </span>
                                      <span className="text-sm text-gray-500">
                                        {submission.studentEmail}
                                      </span>
                                    </div>
                                    <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(submission.status)}`}>
                                      {getStatusIcon(submission.status)}
                                      {submission.status.replace('_', ' ').toUpperCase()}
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-4 mb-2">
                                    <div className="flex items-center gap-2">
                                      <Target size={16} className="text-gray-500" />
                                      <span className="font-medium text-gray-900">
                                        {submission.projectProgress.projectTitle}
                                      </span>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-6 text-sm text-gray-500">
                                    <div className="flex items-center gap-1">
                                      <Calendar size={14} />
                                      {new Date(submission.submittedAt).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Star size={14} />
                                      {submission.academicProgress.coursesCompleted}/{submission.academicProgress.totalCourses} Courses
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Target size={14} />
                                      {submission.projectProgress.milestonesCompleted}/{submission.projectProgress.totalMilestones} Milestones
                                    </div>
                                    {submission.academicProgress.gpa && (
                                      <div className="flex items-center gap-1">
                                        <BookOpen size={14} />
                                        GPA: {submission.academicProgress.gpa}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => router.push(`/dashboard/supervisor/reviews/progress/${submission.id}`)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                  >
                                    <Eye size={16} />
                                    Review
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              
              {filteredCohorts.length === 0 && (
                <div className="text-center py-12">
                  <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
                  <p className="text-gray-500">
                    {searchTerm || statusFilter !== 'all' || cohortFilter !== 'all'
                      ? 'Try adjusting your filters or search terms.'
                      : 'No progress submissions have been submitted yet.'
                    }
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DashboardLayout>
    </RoleRedirect>
  );
}
