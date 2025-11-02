# iHub Component Library

A comprehensive collection of reusable React components built with the unified design system for the iHub Management System.

## 🎯 Overview

This component library provides a complete set of pre-built components for creating consistent, professional, and accessible user interfaces across the iHub Management System.

## 📁 Component Structure

```
src/components/
├── layout/                 # Layout components
│   ├── PageLayout.tsx
│   ├── SectionLayout.tsx
│   └── GridLayout.tsx
├── dashboard/              # Dashboard components
│   ├── DashboardHeader.tsx
│   ├── DashboardCard.tsx
│   └── StatsOverview.tsx
├── admin/                  # Admin management components
│   ├── AdminPageHeader.tsx
│   └── DataTable.tsx
├── student/                # Student-specific components
│   └── StudentDashboard.tsx
├── supervisor/             # Supervisor components
│   └── SupervisorDashboard.tsx
├── mentor/                 # Mentor components
│   └── MentorDashboard.tsx
├── common/                 # Common utility components
│   ├── EmptyState.tsx
│   ├── LoadingState.tsx
│   └── StatusBadge.tsx
├── examples/               # Component examples
│   └── ComponentShowcase.tsx
└── index.ts               # Main export file
```

## 🚀 Quick Start

### Import Components

```tsx
import {
  PageLayout,
  SectionLayout,
  DashboardCard,
  DataTable,
  StatusBadge,
  EmptyState
} from '../components';
```

### Basic Usage

```tsx
function MyPage() {
  return (
    <PageLayout
      title="My Page"
      subtitle="Page description"
      actions={<button className="btn btn-primary">Action</button>}
    >
      <SectionLayout title="Content Section">
        <DashboardCard title="My Card">
          <p>Card content goes here</p>
        </DashboardCard>
      </SectionLayout>
    </PageLayout>
  );
}
```

## 📚 Component Documentation

### Layout Components

#### PageLayout
Main page container with consistent structure.

```tsx
<PageLayout
  title="Page Title"
  subtitle="Page description"
  actions={<button>Action</button>}
  background="gradient" // 'default' | 'gradient' | 'white' | 'gray'
  className="custom-class"
>
  {children}
</PageLayout>
```

**Props:**
- `title?: string` - Page title
- `subtitle?: string` - Page subtitle
- `actions?: React.ReactNode` - Action buttons
- `background?: 'default' | 'gradient' | 'white' | 'gray'` - Background style
- `className?: string` - Additional CSS classes

#### SectionLayout
Reusable section containers with optional headers.

```tsx
<SectionLayout
  title="Section Title"
  subtitle="Section description"
  actions={<button>Action</button>}
  variant="card" // 'default' | 'card' | 'bordered' | 'elevated'
  padding="md" // 'none' | 'sm' | 'md' | 'lg'
>
  {children}
</SectionLayout>
```

#### GridLayout
Responsive grid system for layouts.

```tsx
<GridLayout
  columns={3} // 1-6
  gap="md" // 'sm' | 'md' | 'lg' | 'xl'
  responsive={true}
>
  {children}
</GridLayout>
```

### Dashboard Components

#### DashboardHeader
Header component for dashboard pages.

```tsx
<DashboardHeader
  title="Dashboard"
  subtitle="Welcome to your dashboard"
  user={{
    name: 'John Doe',
    role: 'Admin',
    avatar: '/path/to/avatar.jpg'
  }}
  actions={<button>Settings</button>}
  stats={[
    { label: 'Total Users', value: '1,234', change: '+12%', changeType: 'positive' }
  ]}
/>
```

#### DashboardCard
Flexible card component for dashboard content.

```tsx
<DashboardCard
  title="Card Title"
  subtitle="Card description"
  icon={<IconComponent />}
  actions={<button>Action</button>}
  variant="elevated" // 'default' | 'elevated' | 'bordered' | 'gradient'
  loading={false}
>
  {children}
</DashboardCard>
```

#### StatsOverview
Statistics display component.

```tsx<StatsOverview
  title="Statistics"
  stats={[
    {
      label: 'Total Users',
      value: '1,234',
      change: '+12%',
      changeType: 'positive',
      icon: <IconComponent />,
      color: 'blue'
    }
  ]}
  columns={4} // 2-6
/>
```

### Admin Components

#### AdminPageHeader
Specialized header for admin pages with breadcrumbs.

```tsx
<AdminPageHeader
  title="Admin Page"
  subtitle="Manage system settings"
  breadcrumbs={[
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Admin', href: '/admin' },
    { label: 'Settings' }
  ]}
  actions={<button>Add Item</button>}
  stats={[
    { label: 'Total Items', value: '100', icon: <IconComponent /> }
  ]}
/>
```

#### DataTable
Advanced data table with sorting and selection.

```tsx
<DataTable
  columns={[
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'status', label: 'Status', render: (value) => <StatusBadge status={value} /> }
  ]}
  data={tableData}
  loading={false}
  selectable={true}
  onSort={(column, direction) => handleSort(column, direction)}
  onRowClick={(row) => handleRowClick(row)}
  onSelectionChange={(selected) => handleSelection(selected)}
/>
```

### Role-specific Dashboards

#### StudentDashboard
Complete dashboard for student users.

```tsx
<StudentDashboard
  student={{
    name: 'John Doe',
    email: 'john@example.com',
    cohort: '2024 Spring',
    status: 'active'
  }}
  stats={[
    { label: 'Proposals Submitted', value: 3, change: '+1 this month', changeType: 'positive' }
  ]}
  recentActivity={[
    {
      id: '1',
      title: 'Proposal Submitted',
      description: 'AI Research Project proposal submitted',
      date: '2 hours ago',
      type: 'proposal'
    }
  ]}
  upcomingDeadlines={[
    {
      id: '1',
      title: 'Final Project Submission',
      date: '2024-03-15',
      priority: 'high'
    }
  ]}
/>
```

#### SupervisorDashboard
Dashboard for supervisor users.

```tsx
<SupervisorDashboard
  supervisor={{
    name: 'Dr. Jane Smith',
    email: 'jane@example.com',
    department: 'Computer Science'
  }}
  stats={[
    { label: 'Active Cohorts', value: 2, change: '+1 this month', changeType: 'positive' }
  ]}
  cohorts={[
    {
      id: '1',
      name: 'Spring 2024',
      studentCount: 25,
      status: 'active'
    }
  ]}
  recentProposals={[
    {
      id: '1',
      title: 'AI Research Project',
      student: 'John Doe',
      status: 'pending',
      submittedAt: '2 hours ago'
    }
  ]}
/>
```

#### MentorDashboard
Dashboard for mentor users.

```tsx
<MentorDashboard
  mentor={{
    name: 'Dr. Bob Johnson',
    email: 'bob@example.com',
    specialization: 'Machine Learning'
  }}
  stats={[
    { label: 'Active Mentees', value: 5, change: '+2 this month', changeType: 'positive' }
  ]}
  mentees={[
    {
      id: '1',
      name: 'Alice Wilson',
      project: 'Deep Learning Research',
      progress: 75,
      lastMeeting: '1 week ago',
      status: 'active'
    }
  ]}
  upcomingMeetings={[
    {
      id: '1',
      mentee: 'Alice Wilson',
      project: 'Deep Learning Research',
      date: '2024-03-15',
      time: '2:00 PM',
      type: 'one-on-one'
    }
  ]}
/>
```

### Common Components

#### EmptyState
Display when no data is available.

```tsx
<EmptyState
  icon={<CustomIcon />}
  title="No data available"
  description="There are no items to display at this time."
  action={{
    label: 'Add Item',
    onClick: () => handleAddItem(),
    variant: 'primary' // 'primary' | 'secondary' | 'outline'
  }}
/>
```

#### LoadingState
Loading indicators for async operations.

```tsx
<LoadingState
  message="Loading data..."
  size="md" // 'sm' | 'md' | 'lg'
/>
```

#### StatusBadge
Status indicators with consistent styling.

```tsx
<StatusBadge
  status="active" // 'active' | 'inactive' | 'pending' | 'completed' | 'approved' | 'rejected' | etc.
  variant="default" // 'default' | 'outline' | 'solid'
  size="md" // 'sm' | 'md' | 'lg'
/>
```

## 🎨 Styling

All components use the unified design system and can be customized with:

1. **Design System Classes** - Use predefined classes from the design system
2. **Tailwind Classes** - Apply additional Tailwind CSS classes
3. **Custom CSS** - Add custom styles through the `className` prop

### Example Customization

```tsx
<DashboardCard
  title="Custom Card"
  className="border-2 border-blue-500 shadow-lg"
>
  <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
    Custom content with additional styling
  </div>
</DashboardCard>
```

## 📱 Responsive Design

All components are built with mobile-first responsive design:

- **Mobile** (< 640px): Single column layouts, stacked elements
- **Tablet** (640px - 1024px): Two column layouts, compact spacing
- **Desktop** (> 1024px): Multi-column layouts, full spacing

## ♿ Accessibility

Components include built-in accessibility features:

- **Keyboard Navigation** - Full keyboard support
- **Screen Reader Support** - Proper ARIA labels and descriptions
- **Focus Management** - Visible focus indicators
- **Color Contrast** - WCAG compliant color combinations
- **Semantic HTML** - Proper HTML structure

## 🔧 Customization

### Creating Custom Components

```tsx
import { DashboardCard } from '../components';

function CustomComponent({ title, data }) {
  return (
    <DashboardCard title={title}>
      <div className="custom-content">
        {data.map(item => (
          <div key={item.id} className="custom-item">
            {item.name}
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}
```

### Extending Existing Components

```tsx
import { DashboardCard } from '../components';

function ExtendedCard({ title, data, onItemClick }) {
  return (
    <DashboardCard
      title={title}
      actions={
        <button onClick={onItemClick} className="btn btn-primary">
          Add Item
        </button>
      }
    >
      <div className="space-y-2">
        {data.map(item => (
          <div
            key={item.id}
            className="p-2 border rounded hover:bg-gray-50 cursor-pointer"
            onClick={() => onItemClick(item)}
          >
            {item.name}
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}
```

## 🧪 Testing

### Component Testing Example

```tsx
import { render, screen } from '@testing-library/react';
import { DashboardCard } from '../components';

test('renders dashboard card with title', () => {
  render(
    <DashboardCard title="Test Card">
      <p>Test content</p>
    </DashboardCard>
  );
  
  expect(screen.getByText('Test Card')).toBeInTheDocument();
  expect(screen.getByText('Test content')).toBeInTheDocument();
});
```

## 📖 Examples

See `src/components/examples/ComponentShowcase.tsx` for comprehensive examples of all components in action.

## 🤝 Contributing

When adding new components:

1. Follow the established patterns
2. Include TypeScript types
3. Add proper documentation
4. Include accessibility features
5. Test across different screen sizes
6. Update this README

## 📄 License

This component library is part of the iHub Management System.
