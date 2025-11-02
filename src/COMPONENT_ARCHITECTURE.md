# 🎯 New Component Architecture

## 📋 **Overview**

The project has been reorganized to create a clear separation between **Components** (reusable UI building blocks) and **Sections** (feature-specific compositions). This eliminates confusion and makes the codebase much easier to navigate and maintain.

## 🏗️ **Architecture**

### **Components** (`src/components/ui/`)
Reusable UI building blocks that can be used anywhere in the application.

### **Sections** (`src/sections/`)
Feature-specific compositions that combine components to create complete UI sections.

---

## 📁 **Component Structure**

### **UI Components** (`src/components/ui/`)

```
src/components/ui/
├── cards/              # Card components
│   ├── Card.tsx        # Base card component
│   ├── DataCard.tsx    # Data display card
│   ├── ActionCard.tsx  # Action card with buttons
│   └── index.ts
├── tables/             # Table components
│   ├── Table.tsx       # Data table with sorting, selection
│   └── index.ts
├── modals/             # Modal components
│   ├── Modal.tsx       # Base modal component
│   ├── ConfirmModal.tsx # Confirmation modal
│   └── index.ts
├── forms/              # Form components
│   ├── Form.tsx        # Form wrapper
│   ├── FormField.tsx   # Form field with label/error
│   ├── Input.tsx       # Text input
│   ├── Select.tsx      # Dropdown select
│   ├── Textarea.tsx    # Textarea input
│   └── index.ts
└── index.ts            # Main UI exports
```

### **Feature Components** (`src/components/`)

```
src/components/
├── ui/                 # Reusable UI building blocks
├── cohort/             # Cohort-specific components
├── user/               # User-specific components
├── proposal/           # Proposal-specific components
├── mentor/             # Mentor-specific components
├── common/             # Common utility components
├── buttons/            # Button components
├── forms/              # Legacy form components
└── layout/             # Layout components
```

---

## 🎨 **Section Structure**

### **Common Sections** (`src/sections/common/`)

```
src/sections/common/
├── StatsSection.tsx    # Statistics display section
├── TableSection.tsx    # Data table section
├── ActionsSection.tsx  # Action buttons section
├── HeaderSection.tsx   # Page header section
└── index.ts
```

### **Role-Based Sections** (`src/sections/`)

```
src/sections/
├── common/             # Reusable sections
├── admin/               # Admin-specific sections
├── supervisor/          # Supervisor-specific sections
├── mentor/              # Mentor-specific sections
├── student/             # Student-specific sections
└── index.ts
```

---

## 🚀 **Usage Examples**

### **Using UI Components**

```typescript
// Import UI components
import { Card, DataCard, Table, Modal, Form, Input } from '../components/ui';

// Use in your component
function MyComponent() {
  return (
    <div>
      <Card>
        <h2>My Card</h2>
        <p>Card content</p>
      </Card>
      
      <DataCard
        title="Total Users"
        value={150}
        trend={{ value: 12, isPositive: true }}
      />
      
      <Table
        data={users}
        columns={columns}
        onRowClick={handleRowClick}
      />
    </div>
  );
}
```

### **Using Common Sections**

```typescript
// Import common sections
import { StatsSection, TableSection, HeaderSection } from '../sections/common';

// Use in your page
function AdminDashboard() {
  const stats = [
    { title: 'Total Users', value: 150, trend: { value: 12, isPositive: true } },
    { title: 'Active Cohorts', value: 8, trend: { value: 5, isPositive: true } }
  ];

  return (
    <div>
      <HeaderSection
        title="Admin Dashboard"
        subtitle="Manage your innovation hub"
        actions={<button>Add New</button>}
      />
      
      <StatsSection
        title="Overview"
        stats={stats}
        columns={4}
      />
      
      <TableSection
        title="Recent Users"
        data={users}
        columns={userColumns}
        actions={<button>Export</button>}
      />
    </div>
  );
}
```

### **Creating Role-Specific Sections**

```typescript
// src/sections/admin/CohortManagementSection.tsx
import { HeaderSection, StatsSection, TableSection } from '../common';
import { Cohort } from '../../types/cohort';

interface AdminCohortManagementSectionProps {
  cohorts: Cohort[];
  stats: any;
  onAddCohort: () => void;
  onEditCohort: (cohort: Cohort) => void;
}

export function AdminCohortManagementSection({
  cohorts,
  stats,
  onAddCohort,
  onEditCohort
}: AdminCohortManagementSectionProps) {
  return (
    <div>
      <HeaderSection
        title="Cohort Management"
        subtitle="Create and manage cohorts"
        actions={
          <button onClick={onAddCohort}>
            Add Cohort
          </button>
        }
      />
      
      <StatsSection
        stats={stats}
        columns={4}
      />
      
      <TableSection
        title="Cohorts"
        data={cohorts}
        columns={cohortColumns}
        onRowClick={onEditCohort}
      />
    </div>
  );
}
```

---

## ✅ **Benefits**

### **1. Clear Organization**
- **Components**: Reusable UI building blocks
- **Sections**: Feature-specific compositions
- **No confusion** about where things belong

### **2. Easy to Find**
- Need a table? → `src/components/ui/tables/`
- Need a card? → `src/components/ui/cards/`
- Need a modal? → `src/components/ui/modals/`
- Need a form? → `src/components/ui/forms/`

### **3. Consistent Patterns**
- All cards follow the same structure
- All tables have the same features
- All modals behave consistently
- All forms have the same validation

### **4. Easy to Maintain**
- Change a component once, affects everywhere
- Add new features to existing components
- Consistent styling and behavior

### **5. Faster Development**
- Reuse existing components
- Compose sections from components
- Focus on business logic, not UI building

---

## 🔄 **Migration Guide**

### **Step 1: Use UI Components**
Replace custom components with UI components:

```typescript
// Before
<div className="custom-card">
  <h3>{title}</h3>
  <p>{content}</p>
</div>

// After
<Card>
  <h3>{title}</h3>
  <p>{content}</p>
</Card>
```

### **Step 2: Use Common Sections**
Replace custom sections with common sections:

```typescript
// Before
<div className="stats-grid">
  {stats.map(stat => <div key={stat.id}>{stat.value}</div>)}
</div>

// After
<StatsSection stats={stats} columns={4} />
```

### **Step 3: Create Role Sections**
Create role-specific sections that use common sections:

```typescript
// src/sections/admin/UserManagementSection.tsx
export function AdminUserManagementSection(props) {
  return (
    <div>
      <HeaderSection {...headerProps} />
      <StatsSection {...statsProps} />
      <TableSection {...tableProps} />
    </div>
  );
}
```

---

## 📝 **Best Practices**

### **1. Component Composition**
- Build complex UIs by composing simple components
- Use sections to group related components
- Keep components focused on single responsibility

### **2. Props Interface**
- Define clear, typed interfaces for all components
- Use optional props with sensible defaults
- Document complex props with JSDoc

### **3. Styling**
- Use CSS modules for component-specific styles
- Follow consistent naming conventions
- Use CSS custom properties for theming

### **4. Accessibility**
- Include proper ARIA attributes
- Ensure keyboard navigation works
- Test with screen readers

### **5. Performance**
- Use React.memo for expensive components
- Implement proper loading states
- Optimize re-renders with useCallback/useMemo

---

## 🎯 **Next Steps**

1. **Migrate existing components** to use the new UI components
2. **Create role-specific sections** for each user type
3. **Update all pages** to use the new sections
4. **Remove duplicate components** and consolidate functionality
5. **Add comprehensive tests** for all components and sections

This new architecture makes the codebase much more maintainable and easier to understand! 🚀
