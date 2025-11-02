import React, { useState, useEffect } from 'react';

interface ReportFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  cohortFilter: string;
  mentorFilter: string;
  reportType: 'overview' | 'cohorts' | 'students' | 'projects' | 'mentors';
}

interface ProjectData {
  id: string;
  title: string;
  student: string;
  cohort: string;
  mentor: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'completed';
  priority: 'low' | 'medium' | 'high';
  progress: number;
  qualityScore: number;
  complexity: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  startDate: string;
  dueDate: string;
  completedDate?: string;
  technologies: string[];
  description: string;
  milestones: {
    name: string;
    completed: boolean;
    dueDate: string;
  }[];
}

interface ProjectAnalyticsProps {
  filters: ReportFilters;
}

export default function ProjectAnalytics({ filters }: ProjectAnalyticsProps) {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [complexityFilter, setComplexityFilter] = useState<string>('all');

  useEffect(() => {
    fetchProjectData();
  }, [filters]);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockProjects: ProjectData[] = [
        {
          id: '1',
          title: 'AI Chatbot Development',
          student: 'Alice Johnson',
          cohort: 'Computer Science 2024',
          mentor: 'Dr. Sarah Chen',
          status: 'completed',
          priority: 'high',
          progress: 100,
          qualityScore: 92,
          complexity: 'advanced',
          category: 'Machine Learning',
          startDate: '2024-01-15',
          dueDate: '2024-03-15',
          completedDate: '2024-03-12',
          technologies: ['Python', 'TensorFlow', 'React', 'Node.js'],
          description: 'A conversational AI chatbot using natural language processing',
          milestones: [
            { name: 'Research & Planning', completed: true, dueDate: '2024-01-30' },
            { name: 'Data Collection', completed: true, dueDate: '2024-02-15' },
            { name: 'Model Training', completed: true, dueDate: '2024-02-28' },
            { name: 'Frontend Development', completed: true, dueDate: '2024-03-10' },
            { name: 'Testing & Deployment', completed: true, dueDate: '2024-03-15' }
          ]
        },
        {
          id: '2',
          title: 'Data Visualization Dashboard',
          student: 'Bob Smith',
          cohort: 'Data Science 2024',
          mentor: 'Prof. Michael Rodriguez',
          status: 'under_review',
          priority: 'medium',
          progress: 85,
          qualityScore: 88,
          complexity: 'intermediate',
          category: 'Data Visualization',
          startDate: '2024-02-01',
          dueDate: '2024-04-01',
          technologies: ['Python', 'D3.js', 'Flask', 'PostgreSQL'],
          description: 'Interactive dashboard for analyzing sales data',
          milestones: [
            { name: 'Data Analysis', completed: true, dueDate: '2024-02-15' },
            { name: 'UI Design', completed: true, dueDate: '2024-02-28' },
            { name: 'Backend Development', completed: true, dueDate: '2024-03-10' },
            { name: 'Frontend Integration', completed: false, dueDate: '2024-03-20' },
            { name: 'Testing & Review', completed: false, dueDate: '2024-04-01' }
          ]
        },
        {
          id: '3',
          title: 'Mobile App for Campus Navigation',
          student: 'Carol Davis',
          cohort: 'Computer Science 2024',
          mentor: 'Dr. Sarah Chen',
          status: 'approved',
          priority: 'high',
          progress: 60,
          qualityScore: 85,
          complexity: 'intermediate',
          category: 'Mobile Development',
          startDate: '2024-02-15',
          dueDate: '2024-05-15',
          technologies: ['React Native', 'JavaScript', 'Firebase', 'Google Maps API'],
          description: 'Mobile application for campus navigation and event discovery',
          milestones: [
            { name: 'App Design', completed: true, dueDate: '2024-02-28' },
            { name: 'Core Features', completed: true, dueDate: '2024-03-15' },
            { name: 'Map Integration', completed: false, dueDate: '2024-03-30' },
            { name: 'User Authentication', completed: false, dueDate: '2024-04-15' },
            { name: 'Testing & Launch', completed: false, dueDate: '2024-05-15' }
          ]
        },
        {
          id: '4',
          title: 'Blockchain Voting System',
          student: 'David Wilson',
          cohort: 'Engineering 2024',
          mentor: 'Dr. Emily Johnson',
          status: 'draft',
          priority: 'low',
          progress: 25,
          qualityScore: 70,
          complexity: 'advanced',
          category: 'Blockchain',
          startDate: '2024-03-01',
          dueDate: '2024-06-01',
          technologies: ['Solidity', 'Web3.js', 'React', 'Ethereum'],
          description: 'Decentralized voting system using blockchain technology',
          milestones: [
            { name: 'Research & Design', completed: true, dueDate: '2024-03-15' },
            { name: 'Smart Contract Development', completed: false, dueDate: '2024-04-01' },
            { name: 'Frontend Development', completed: false, dueDate: '2024-04-30' },
            { name: 'Testing & Security Audit', completed: false, dueDate: '2024-05-15' },
            { name: 'Deployment', completed: false, dueDate: '2024-06-01' }
          ]
        },
        {
          id: '5',
          title: 'IoT Weather Station',
          student: 'Eva Brown',
          cohort: 'Data Science 2024',
          mentor: 'Prof. Michael Rodriguez',
          status: 'submitted',
          priority: 'medium',
          progress: 90,
          qualityScore: 89,
          complexity: 'intermediate',
          category: 'Internet of Things',
          startDate: '2024-01-20',
          dueDate: '2024-03-20',
          technologies: ['Arduino', 'Python', 'MQTT', 'Raspberry Pi'],
          description: 'Smart weather monitoring system with real-time data collection',
          milestones: [
            { name: 'Hardware Setup', completed: true, dueDate: '2024-02-01' },
            { name: 'Sensor Integration', completed: true, dueDate: '2024-02-15' },
            { name: 'Data Processing', completed: true, dueDate: '2024-03-01' },
            { name: 'Web Interface', completed: true, dueDate: '2024-03-10' },
            { name: 'Final Testing', completed: false, dueDate: '2024-03-20' }
          ]
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setProjects(mockProjects);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch project data');
      console.error('Error fetching project data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'approved':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'submitted':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'draft':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'advanced':
        return 'bg-red-100 text-red-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'beginner':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredProjects = projects.filter(project => {
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    const matchesComplexity = complexityFilter === 'all' || project.complexity === complexityFilter;
    return matchesStatus && matchesComplexity;
  });

  const projectStats = {
    total: projects.length,
    completed: projects.filter(p => p.status === 'completed').length,
    inProgress: projects.filter(p => ['submitted', 'under_review', 'approved'].includes(p.status)).length,
    averageProgress: Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length),
    averageQuality: Math.round(projects.reduce((sum, p) => sum + p.qualityScore, 0) / projects.length)
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 bg-gray-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Project Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Projects</p>
              <p className="text-3xl font-bold text-blue-900">{projectStats.total}</p>
              <p className="text-xs text-blue-600">Across all cohorts</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Completed</p>
              <p className="text-3xl font-bold text-green-900">{projectStats.completed}</p>
              <p className="text-xs text-green-600">
                {Math.round((projectStats.completed / projectStats.total) * 100)}% completion rate
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">In Progress</p>
              <p className="text-3xl font-bold text-purple-900">{projectStats.inProgress}</p>
              <p className="text-xs text-purple-600">Active development</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Avg. Quality</p>
              <p className="text-3xl font-bold text-yellow-900">{projectStats.averageQuality}</p>
              <p className="text-xs text-yellow-600">Quality score</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="sm:w-48">
            <label htmlFor="statusFilter" className="sr-only">
              Filter by status
            </label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="sm:w-48">
            <label htmlFor="complexityFilter" className="sr-only">
              Filter by complexity
            </label>
            <select
              id="complexityFilter"
              value={complexityFilter}
              onChange={(e) => setComplexityFilter(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="all">All Complexity</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {/* Project List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Project Details</h3>
        
        <div className="space-y-4">
          {filteredProjects.map((project) => (
            <div key={project.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <h4 className="text-lg font-semibold text-gray-900 mb-1">{project.title}</h4>
                  <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>by {project.student}</span>
                    <span>•</span>
                    <span>{project.cohort}</span>
                    <span>•</span>
                    <span>Mentor: {project.mentor}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(project.status)}`}>
                    {project.status.replace('_', ' ')}
                  </span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(project.priority)}`}>
                    {project.priority}
                  </span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getComplexityColor(project.complexity)}`}>
                    {project.complexity}
                  </span>
                </div>
              </div>

              {/* Progress and Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Progress</span>
                    <span className={`text-sm font-semibold ${getProgressColor(project.progress)}`}>
                      {project.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        project.progress >= 80
                          ? 'bg-green-500'
                          : project.progress >= 60
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-lg font-bold text-gray-900">{project.qualityScore}</div>
                  <div className="text-xs text-gray-600">Quality Score</div>
                </div>

                <div className="text-center">
                  <div className="text-lg font-bold text-gray-900">
                    {project.milestones.filter(m => m.completed).length}/{project.milestones.length}
                  </div>
                  <div className="text-xs text-gray-600">Milestones</div>
                </div>
              </div>

              {/* Technologies and Timeline */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2 mb-2 sm:mb-0">
                  {project.technologies.map((tech, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="text-sm text-gray-500">
                  <span>Start: {formatDate(project.startDate)}</span>
                  <span className="mx-2">•</span>
                  <span>Due: {formatDate(project.dueDate)}</span>
                  {project.completedDate && (
                    <>
                      <span className="mx-2">•</span>
                      <span>Completed: {formatDate(project.completedDate)}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
