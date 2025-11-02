import React, { useState } from 'react';
import { Buttons } from '../buttons/index';
import {
  PageLayout,
  SectionLayout,
  GridLayout,
  DashboardHeader,
  DashboardCard,
  StatsOverview,
  AdminPageHeader,
  DataTable,
  StudentDashboard,
  SupervisorDashboard,
  MentorDashboard,
  EmptyState,
  LoadingState,
  StatusBadge
} from '../index';

export default function ComponentShowcase() {
  const [loading, setLoading] = useState(false);

  // Sample data for demonstrations
  const stats = [
    { label: 'Total Users', value: '1,234', change: '+12%', changeType: 'positive' as const },
    { label: 'Active Projects', value: '89', change: '+5%', changeType: 'positive' as const },
    { label: 'Completed Tasks', value: '456', change: '-2%', changeType: 'negative' as const },
    { label: 'Pending Reviews', value: '23', change: '0%', changeType: 'neutral' as const }
  ];

  const tableColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (value: string) => <StatusBadge status={value} /> }
  ];

  const tableData = [
    { name: 'John Doe', email: 'john@example.com', role: 'Student', status: 'active' },
    { name: 'Jane Smith', email: 'jane@example.com', role: 'Mentor', status: 'active' },
    { name: 'Bob Johnson', email: 'bob@example.com', role: 'Supervisor', status: 'pending' }
  ];

  const studentData = {
    student: {
      name: 'John Doe',
      email: 'john@example.com',
      cohort: '2024 Spring',
      status: 'active' as const
    },
    stats: [
      { label: 'Proposals Submitted', value: 3, change: '+1 this month', changeType: 'positive' as const },
      { label: 'Projects Active', value: 1, change: '0%', changeType: 'neutral' as const },
      { label: 'Deadlines Met', value: '100%', change: '+5%', changeType: 'positive' as const },
      { label: 'Feedback Received', value: 8, change: '+2 this week', changeType: 'positive' as const }
    ],
    recentActivity: [
      {
        id: '1',
        title: 'Proposal Submitted',
        description: 'AI Research Project proposal submitted for review',
        date: '2 hours ago',
        type: 'proposal' as const
      },
      {
        id: '2',
        title: 'Feedback Received',
        description: 'Received feedback on Machine Learning proposal',
        date: '1 day ago',
        type: 'feedback' as const
      }
    ],
    upcomingDeadlines: [
      {
        id: '1',
        title: 'Final Project Submission',
        date: '2024-03-15',
        priority: 'high' as const
      },
      {
        id: '2',
        title: 'Progress Report Due',
        date: '2024-03-20',
        priority: 'medium' as const
      }
    ]
  };

  return (
    <PageLayout
      title="Component Showcase"
      subtitle="Demonstration of all available components"
      background="gradient"
    >
      {/* Layout Components Section */}
      <SectionLayout
        title="Layout Components"
        subtitle="Page and section layout components"
        variant="card"
      >
        <GridLayout columns={3} gap="md">
          <DashboardCard
            title="Page Layout"
            subtitle="Main page container with header and content"
            icon={
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            }
          >
            <p className="text-sm text-gray-600">
              Provides consistent page structure with title, subtitle, and action areas.
            </p>
          </DashboardCard>

          <DashboardCard
            title="Section Layout"
            subtitle="Reusable section containers"
            icon={
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            }
          >
            <p className="text-sm text-gray-600">
              Flexible section containers with optional headers and actions.
            </p>
          </DashboardCard>

          <DashboardCard
            title="Grid Layout"
            subtitle="Responsive grid system"
            icon={
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            }
          >
            <p className="text-sm text-gray-600">
              Responsive grid layouts with customizable columns and gaps.
            </p>
          </DashboardCard>
        </GridLayout>
      </SectionLayout>

      {/* Dashboard Components Section */}
      <SectionLayout
        title="Dashboard Components"
        subtitle="Components for dashboard interfaces"
        variant="card"
      >
        <div className="space-y-6">
          <DashboardHeader
            title="Dashboard Header Example"
            subtitle="Shows user info and stats"
            user={{
              name: 'John Doe',
              role: 'Admin',
              avatar: undefined
            }}
            actions={
              <Buttons variant="contained" color="add">Settings</Buttons>
            }
            stats={stats.slice(0, 2)}
          />

          <StatsOverview
            title="Statistics Overview"
            stats={stats}
            columns={4}
          />
        </div>
      </SectionLayout>

      {/* Admin Components Section */}
      <SectionLayout
        title="Admin Components"
        subtitle="Components for admin interfaces"
        variant="card"
      >
        <div className="space-y-6">
          <AdminPageHeader
            title="Admin Page Header"
            subtitle="With breadcrumbs and actions"
            breadcrumbs={[
              { label: 'Dashboard', href: '/dashboard' },
              { label: 'Users', href: '/admin/users' },
              { label: 'Manage' }
            ]}
            actions={
              <div className="flex space-x-2">
                <Buttons variant="outlined" color="default">Export</Buttons>
                <Buttons variant="contained" color="add">Add User</Buttons>
              </div>
            }
            stats={[
              { label: 'Total Users', value: '1,234', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" /></svg> },
              { label: 'Active Users', value: '1,100', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> }
            ]}
          />

          <DataTable
            columns={tableColumns}
            data={tableData}
            selectable
            onRowClick={(row) => console.log('Row clicked:', row)}
          />
        </div>
      </SectionLayout>

      {/* Role-specific Dashboards Section */}
      <SectionLayout
        title="Role-specific Dashboards"
        subtitle="Specialized dashboards for different user roles"
        variant="card"
      >
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Dashboard</h3>
            <StudentDashboard {...studentData} />
          </div>
        </div>
      </SectionLayout>

      {/* Common Components Section */}
      <SectionLayout
        title="Common Components"
        subtitle="Reusable utility components"
        variant="card"
      >
        <GridLayout columns={3} gap="md">
          <DashboardCard
            title="Status Badges"
            subtitle="Various status indicators"
          >
            <div className="space-y-2">
              <StatusBadge status="active" />
              <StatusBadge status="pending" />
              <StatusBadge status="completed" />
              <StatusBadge status="rejected" />
            </div>
          </DashboardCard>

          <DashboardCard
            title="Empty State"
            subtitle="When no data is available"
          >
            <EmptyState
              title="No data available"
              description="There are no items to display at this time."
              action={{
                label: 'Add Item',
                onClick: () => console.log('Add item clicked')
              }}
            />
          </DashboardCard>

          <DashboardCard
            title="Loading State"
            subtitle="Loading indicators"
          >
            <div className="space-y-4">
              <LoadingState message="Loading data..." size="sm" />
              <LoadingState message="Processing..." size="md" />
              <LoadingState message="Please wait..." size="lg" />
            </div>
          </DashboardCard>
        </GridLayout>
      </SectionLayout>

      {/* Interactive Demo Section */}
      <SectionLayout
        title="Interactive Demo"
        subtitle="Test component interactions"
        variant="card"
      >
        <div className="space-y-4">
          <div className="flex space-x-4">
            <Buttons variant="contained" color="add"
              onClick={() => setLoading(!loading)}
            >
              {loading ? 'Stop Loading' : 'Start Loading'}
            </Buttons>
            <Buttons variant="outlined" color="default">
              Secondary Action
            </Buttons>
            <Buttons variant="outlined" color="add">
              Outline Button
            </Buttons>
          </div>

          {loading && (
            <LoadingState message="Processing your request..." />
          )}
        </div>
      </SectionLayout>
    </PageLayout>
  );
}
