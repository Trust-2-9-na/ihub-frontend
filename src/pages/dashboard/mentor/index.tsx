import React from 'react';
import DashboardLayout from '../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../guards/ProtectedRoute';
import MentorDashboard from '../../../components/mentor/MentorDashboard';

export default function MentorDashboardPage() {
  // In a real app, this would come from authentication context
  const mentorId = 'mentor-1';

  return (
    <ProtectedRoute allowedRoles={['mentor']}>
      <DashboardLayout>
        <MentorDashboard mentorId={mentorId} />
      </DashboardLayout>
    </ProtectedRoute>
  );
}