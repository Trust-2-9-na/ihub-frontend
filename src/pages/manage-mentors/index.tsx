import React, { useState, useEffect } from "react";
import DashboardLayout from '../../layouts/DashboardLayout';
import RouteGuard from '../../guards/RouteGuard';
import MentorManagementHeader from "../../sections/header/Users/MentorManagementHeader";
import MentorStats from "../../sections/Stats/Users/MentorStats";
import MentorFilters from "../../sections/Filter/Users/MentorFilters";
import { MentorGrid } from "../../components/user";
import MentorAssignmentModal from "../../components/modals/supervisor/MentorAssignmentModal";
import MentorPerformanceModal from "../../components/modals/supervisor/MentorPerformanceModal";
import Toast from '../../components/common/Toast';

interface Mentor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  experience: string;
  department: string;
  status: 'active' | 'inactive' | 'busy';
  assignedStudents: number;
  maxStudents: number;
  performance: {
    rating: number;
    completedSessions: number;
    totalSessions: number;
    studentSatisfaction: number;
  };
  joinedAt: string;
  lastActive: string;
}

interface MentorFilters {
  searchTerm: string;
  statusFilter: 'all' | 'active' | 'inactive' | 'busy';
  specializationFilter: string;
  sortBy: 'name' | 'performance' | 'assignedStudents' | 'joinedAt';
  sortOrder: 'asc' | 'desc';
}

export default function ManageMentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<MentorFilters>({
    searchTerm: '',
    statusFilter: 'all',
    specializationFilter: 'all',
    sortBy: 'name',
    sortOrder: 'asc'
  });
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    fetchMentors();
  }, [filters]);

  const fetchMentors = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockMentors: Mentor[] = [
        {
          id: '1',
          name: 'Dr. Sarah Chen',
          email: 'sarah.chen@university.edu',
          specialization: 'Machine Learning & AI',
          experience: '8 years',
          department: 'Computer Science',
          status: 'active',
          assignedStudents: 5,
          maxStudents: 8,
          performance: {
            rating: 4.8,
            completedSessions: 24,
            totalSessions: 26,
            studentSatisfaction: 92
          },
          joinedAt: '2024-01-15T00:00:00Z',
          lastActive: '2024-03-12T14:30:00Z'
        },
        {
          id: '2',
          name: 'Prof. Michael Rodriguez',
          email: 'michael.rodriguez@university.edu',
          specialization: 'Software Engineering',
          experience: '12 years',
          department: 'Engineering',
          status: 'active',
          assignedStudents: 3,
          maxStudents: 6,
          performance: {
            rating: 4.6,
            completedSessions: 18,
            totalSessions: 20,
            studentSatisfaction: 88
          },
          joinedAt: '2024-01-20T00:00:00Z',
          lastActive: '2024-03-11T16:45:00Z'
        },
        {
          id: '3',
          name: 'Dr. Emily Johnson',
          email: 'emily.johnson@university.edu',
          specialization: 'Data Science',
          experience: '6 years',
          department: 'Statistics',
          status: 'busy',
          assignedStudents: 6,
          maxStudents: 6,
          performance: {
            rating: 4.9,
            completedSessions: 30,
            totalSessions: 32,
            studentSatisfaction: 95
          },
          joinedAt: '2024-02-01T00:00:00Z',
          lastActive: '2024-03-10T11:20:00Z'
        },
        {
          id: '4',
          name: 'Prof. David Kim',
          email: 'david.kim@university.edu',
          specialization: 'Cybersecurity',
          experience: '10 years',
          department: 'Computer Science',
          status: 'inactive',
          assignedStudents: 0,
          maxStudents: 5,
          performance: {
            rating: 4.2,
            completedSessions: 12,
            totalSessions: 15,
            studentSatisfaction: 85
          },
          joinedAt: '2024-01-10T00:00:00Z',
          lastActive: '2024-02-28T09:15:00Z'
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setMentors(mockMentors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch mentors');
      console.error('Error fetching mentors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignStudents = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setShowAssignmentModal(true);
  };

  const handleViewPerformance = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setShowPerformanceModal(true);
  };

  const handleAssignmentComplete = (success: boolean) => {
    if (success) {
      setToast({ message: 'Student assignment updated successfully!', type: 'success' });
      fetchMentors(); // Refresh data
    } else {
      setToast({ message: 'Failed to update student assignment. Please try again.', type: 'error' });
    }
    setShowAssignmentModal(false);
    setSelectedMentor(null);
  };

  const handlePerformanceClose = () => {
    setShowPerformanceModal(false);
    setSelectedMentor(null);
  };

  const handleFiltersChange = (newFilters: MentorFilters) => {
    setFilters(newFilters);
  };

  const filteredMentors = mentors.filter(mentor => {
    const matchesSearch = mentor.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
                         mentor.email.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
                         mentor.specialization.toLowerCase().includes(filters.searchTerm.toLowerCase());
    
    const matchesStatus = filters.statusFilter === 'all' || mentor.status === filters.statusFilter;
    const matchesSpecialization = filters.specializationFilter === 'all' || 
                                 mentor.specialization === filters.specializationFilter;
    
    return matchesSearch && matchesStatus && matchesSpecialization;
  });

  const specializations = Array.from(new Set(mentors.map(m => m.specialization)));

  return (
    <RouteGuard allowedRoles={["supervisor"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          <div className="space-y-6 p-6">
            {/* Header */}
            <MentorManagementHeader
              onAssignNew={() => setShowAssignmentModal(true)}
              onRefresh={fetchMentors}
              loading={loading}
            />

            {/* Stats */}
            <MentorStats mentors={mentors} />

            {/* Filters */}
            <MentorFilters
              filters={filters}
              specializations={specializations}
              onFiltersChange={handleFiltersChange}
            />

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Mentors Grid */}
            <MentorGrid
              mentors={filteredMentors}
              loading={loading}
              onAssignStudents={handleAssignStudents}
              onViewPerformance={handleViewPerformance}
            />

            {/* Assignment Modal */}
            {showAssignmentModal && selectedMentor && (
              <MentorAssignmentModal
                mentor={selectedMentor}
                onClose={() => {
                  setShowAssignmentModal(false);
                  setSelectedMentor(null);
                }}
                onComplete={handleAssignmentComplete}
              />
            )}

            {/* Performance Modal */}
            {showPerformanceModal && selectedMentor && (
              <MentorPerformanceModal
                mentor={selectedMentor}
                onClose={handlePerformanceClose}
              />
            )}

            {/* Toast Notifications */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </div>
      </DashboardLayout>
    </RouteGuard>
  );
}
