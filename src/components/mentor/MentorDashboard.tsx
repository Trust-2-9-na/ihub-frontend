import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import MentorStats from '../../sections/Stats/Users/MentorTaskStats';
import MentorTasks from './MentorTasks';
import { Student, MentorTask } from '../../types/cohort';

import { Buttons } from '../buttons';
interface MentorDashboardProps {
  mentorId: string;
}

export default function MentorDashboard({ mentorId }: MentorDashboardProps) {
  const [assignedStudents, setAssignedStudents] = useState<Student[]>([]);
  const [tasks, setTasks] = useState<MentorTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [mentorId]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API calls
      const mockStudents: Student[] = [
        {
          id: 'student-1',
          name: 'Alice Johnson',
          email: 'alice.johnson@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
          specialization: 'Computer Science',
          experience: '2nd Year',
          department: 'Computer Science',
          cohortId: 'cohort-1',
          progress: 75,
          lastActivity: '2024-01-20T10:30:00Z',
          currentProject: 'AI Chatbot Development',
          nextMilestone: 'Complete API Integration',
          mentorNotes: 'Making excellent progress on the backend implementation'
        },
        {
          id: 'student-2',
          name: 'Bob Smith',
          email: 'bob.smith@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-16T00:00:00Z',
          specialization: 'Data Science',
          experience: '3rd Year',
          department: 'Data Science',
          cohortId: 'cohort-1',
          progress: 60,
          lastActivity: '2024-01-19T14:20:00Z',
          currentProject: 'Machine Learning Pipeline',
          nextMilestone: 'Data Preprocessing Complete',
          mentorNotes: 'Needs help with feature engineering'
        },
        {
          id: 'student-3',
          name: 'Carol Davis',
          email: 'carol.davis@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-17T00:00:00Z',
          specialization: 'Software Engineering',
          experience: '2nd Year',
          department: 'Engineering',
          cohortId: 'cohort-1',
          progress: 90,
          lastActivity: '2024-01-21T09:15:00Z',
          currentProject: 'Mobile App Development',
          nextMilestone: 'App Store Submission',
          mentorNotes: 'Ready for final review and deployment'
        },
        {
          id: 'student-4',
          name: 'David Wilson',
          email: 'david.wilson@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-18T00:00:00Z',
          specialization: 'Machine Learning',
          experience: '4th Year',
          department: 'Computer Science',
          cohortId: 'cohort-1',
          progress: 45,
          lastActivity: '2024-01-18T16:45:00Z',
          currentProject: 'Deep Learning Research',
          nextMilestone: 'Model Training Complete',
          mentorNotes: 'Struggling with hyperparameter tuning'
        }
      ];

      const mockTasks: MentorTask[] = [
        {
          id: 'task-1',
          title: 'Review Alice\'s API Documentation',
          description: 'Review and provide feedback on the API documentation for the chatbot project',
          studentId: 'student-1',
          studentName: 'Alice Johnson',
          dueDate: '2024-01-25T17:00:00Z',
          priority: 'high',
          status: 'pending',
          type: 'review',
          createdAt: '2024-01-20T10:00:00Z'
        },
        {
          id: 'task-2',
          title: 'Help Bob with Feature Engineering',
          description: 'Schedule a session to help Bob understand feature engineering techniques',
          studentId: 'student-2',
          studentName: 'Bob Smith',
          dueDate: '2024-01-23T14:00:00Z',
          priority: 'medium',
          status: 'pending',
          type: 'meeting',
          createdAt: '2024-01-19T15:30:00Z'
        },
        {
          id: 'task-3',
          title: 'Final Review - Carol\'s Mobile App',
          description: 'Conduct final review of Carol\'s mobile app before app store submission',
          studentId: 'student-3',
          studentName: 'Carol Davis',
          dueDate: '2024-01-22T12:00:00Z',
          priority: 'high',
          status: 'in_progress',
          type: 'review',
          createdAt: '2024-01-21T09:00:00Z'
        },
        {
          id: 'task-4',
          title: 'Debug David\'s Model Performance',
          description: 'Help David debug the poor performance of his deep learning model',
          studentId: 'student-4',
          studentName: 'David Wilson',
          dueDate: '2024-01-24T16:00:00Z',
          priority: 'high',
          status: 'pending',
          type: 'debugging',
          createdAt: '2024-01-18T17:00:00Z'
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAssignedStudents(mockStudents);
      setTasks(mockTasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskUpdate = async (taskId: string, updates: Partial<MentorTask>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ));
  };


  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-96 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-64 bg-gray-200 rounded-xl"></div>
              <div className="h-64 bg-gray-200 rounded-xl"></div>
            </div>
            <div className="space-y-6">
              <div className="h-48 bg-gray-200 rounded-xl"></div>
              <div className="h-48 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Dashboard</h3>
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <Buttons variant="contained" color="add"onClick={fetchDashboardData}
          
        >
          Try Again
        </Buttons>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mentor Dashboard</h1>
              <p className="text-gray-600">Overview of your mentorship activities and tasks</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Assigned Students</p>
              <Link 
                href="/dashboard/mentor/students"
                className="text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
              >
                {assignedStudents.length}
              </Link>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Pending Tasks</p>
              <p className="text-2xl font-bold text-orange-600">
                {tasks.filter(task => task.status === 'pending').length}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Completed Tasks</p>
              <p className="text-2xl font-bold text-green-600">
                {tasks.filter(task => task.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tasks */}
          <MentorTasks 
            tasks={tasks}
            onTaskUpdate={handleTaskUpdate}
          />
        </div>

        {/* Right Column - Stats */}
        <div className="space-y-6">
          <MentorStats 
            students={assignedStudents}
            tasks={tasks}
          />
        </div>
      </div>
    </div>
  );
}