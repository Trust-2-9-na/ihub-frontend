import React, { useState, useEffect } from 'react';

interface CohortAnnouncementsProps {
  cohortId: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  authorRole: 'supervisor' | 'mentor' | 'admin';
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
}

export default function CohortAnnouncements({ cohortId }: CohortAnnouncementsProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnnouncements();
  }, [cohortId]);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockAnnouncements: Announcement[] = [
        {
          id: '1',
          title: 'Project Submission Deadline Extended',
          content: 'Due to technical difficulties with the submission portal, we are extending the project submission deadline by 3 days. New deadline is March 15th, 2024.',
          author: 'Dr. Sarah Johnson',
          authorRole: 'supervisor',
          createdAt: '2024-03-10T10:30:00Z',
          priority: 'high',
          isRead: false
        },
        {
          id: '2',
          title: 'Weekly Mentor Check-in Schedule',
          content: 'Please note that mentor check-ins will be held every Tuesday and Thursday from 2-4 PM. Make sure to book your slots in advance.',
          author: 'Prof. Michael Chen',
          authorRole: 'mentor',
          createdAt: '2024-03-08T14:15:00Z',
          priority: 'medium',
          isRead: true
        },
        {
          id: '3',
          title: 'New Learning Resources Available',
          content: 'We have added new learning materials to the cohort resources section. Check out the latest tutorials on machine learning and data visualization.',
          author: 'Admin Team',
          authorRole: 'admin',
          createdAt: '2024-03-05T09:00:00Z',
          priority: 'low',
          isRead: true
        },
        {
          id: '4',
          title: 'Cohort Meeting This Friday',
          content: 'Join us for our monthly cohort meeting this Friday at 3 PM in the main auditorium. We will discuss project progress and upcoming milestones.',
          author: 'Dr. Sarah Johnson',
          authorRole: 'supervisor',
          createdAt: '2024-03-12T16:45:00Z',
          priority: 'medium',
          isRead: false
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      setAnnouncements(mockAnnouncements);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch announcements');
      console.error('Error fetching announcements:', err);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'supervisor':
        return 'bg-purple-100 text-purple-800';
      case 'mentor':
        return 'bg-green-100 text-green-800';
      case 'admin':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900">Announcements</h2>
          <div className="flex items-center px-3 py-1 bg-gradient-to-r from-orange-100 to-red-100 text-orange-800 rounded-full text-sm font-semibold border border-orange-200">
            {announcements.filter(a => !a.isRead).length} New
          </div>
        </div>
      </div>

      {error ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-sm text-red-600">{error}</p>
        </div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <p className="text-sm text-gray-500">No announcements yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <div
              key={announcement.id}
              className={`p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${
                announcement.isRead 
                  ? 'bg-gray-50 border-gray-200' 
                  : 'bg-blue-50 border-blue-200 shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <h3 className={`font-semibold ${announcement.isRead ? 'text-gray-900' : 'text-blue-900'}`}>
                    {announcement.title}
                  </h3>
                  {!announcement.isRead && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(announcement.priority)}`}>
                    {announcement.priority}
                  </span>
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {announcement.content}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(announcement.authorRole)}`}>
                    {announcement.authorRole}
                  </span>
                  <span className="text-xs text-gray-500">
                    by {announcement.author}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {formatDate(announcement.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
