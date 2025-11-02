# Component Refactoring Guide

## 🎯 **Project Complexity Reduction Strategy**

This guide outlines how to reduce project complexity by consolidating components and using the new section-based architecture.

## 📁 **New Architecture Overview**

### **1. Common Sections (`src/sections/common/`)**
Reusable UI patterns that can be used across different features:

- **`DataManagementSection`** - Complete data management with header, stats, filters, table, and actions
- **`FormSection`** - Standardized form layout with header, validation, and actions
- **`ModalSection`** - Consistent modal dialogs with header and content
- **`TableSection`** - Advanced table with sorting, selection, and actions

### **2. Feature Sections (`src/sections/admin-management/`)**
Feature-specific sections that use common components:

- **`UserManagementSection`** - Complete user management using DataManagementSection
- **`CohortManagementSection`** - Complete cohort management using DataManagementSection

## 🔄 **Migration Strategy**

### **Phase 1: Replace Complex Pages with Sections**

#### **Before (Complex):**
```typescript
// src/pages/admin/users/index.tsx - 200+ lines
export default function UserManagementPage() {
  // Complex state management
  // Custom header component
  // Custom stats component
  // Custom filters component
  // Custom table component
  // Custom bulk actions
  // Custom modals
  // ... lots of code
}
```

#### **After (Simple):**
```typescript
// src/pages/admin/users/simplified.tsx - 50 lines
export default function SimplifiedUserManagementPage() {
  const { users, loading, error, stats, filters, ... } = useUserManagement();
  
  return (
    <UserManagementSection
      users={users}
      loading={loading}
      error={error}
      stats={stats}
      filters={filters}
      onAddUser={handleAddUser}
      onEditUser={handleEditUser}
      // ... simple props
    />
  );
}
```

### **Phase 2: Consolidate Similar Components**

#### **Components to Consolidate:**

1. **Table Components** → Use `TableSection`
   - `src/components/admin/DataTable.tsx`
   - `src/sections/admin-management/users/UserTable.tsx`
   - `src/sections/admin-management/cohorts/CohortTable.tsx`

2. **Form Components** → Use `FormSection`
   - `src/sections/admin-management/users/UserForm.tsx`
   - `src/sections/admin-management/cohorts/CohortForm.tsx`
   - `src/sections/admin-management/submission-windows/WindowForm.tsx`

3. **Modal Components** → Use `ModalSection`
   - `src/sections/admin-management/users/UserDetailsModal.tsx`
   - `src/sections/admin-management/cohorts/CohortDetailsModal.tsx`
   - `src/sections/admin-management/submission-windows/WindowDetailsModal.tsx`

4. **Header Components** → Use `DataManagementSection` header
   - `src/sections/admin-management/users/UserManagementHeader.tsx`
   - `src/sections/admin-management/cohorts/CohortManagementHeader.tsx`
   - `src/sections/admin-management/submission-windows/WindowManagementHeader.tsx`

5. **Stats Components** → Use `DataManagementSection` stats
   - `src/sections/admin-management/users/UserStats.tsx`
   - `src/sections/admin-management/cohorts/CohortStats.tsx`

6. **Filter Components** → Use `DataManagementSection` filters
   - `src/sections/admin-management/users/UserFilters.tsx`
   - `src/sections/admin-management/cohorts/CohortFilters.tsx`
   - `src/sections/admin-management/submission-windows/WindowFilters.tsx`

### **Phase 3: Reorganize Component Structure**

#### **New Component Organization:**

```
src/components/
├── common/           # Basic reusable components
│   ├── Toast.tsx
│   ├── LoadingSpinner.tsx
│   ├── EmptyState.tsx
│   └── StatusBadge.tsx
├── forms/            # Form-specific components
│   ├── FormField.tsx
│   ├── FileUpload.tsx
│   └── ApplicationForm.tsx
├── layout/           # Layout components
│   ├── PageLayout.tsx
│   ├── SectionLayout.tsx
│   └── GridLayout.tsx
├── ui/               # UI primitives
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Select.tsx
│   └── Modal.tsx
└── feature/          # Feature-specific components
    ├── cohort/
    ├── user/
    ├── proposal/
    └── mentor/
```

## 🚀 **Benefits of New Architecture**

### **1. Reduced Code Duplication**
- **Before:** 15+ similar table components
- **After:** 1 reusable `TableSection` component

### **2. Consistent UI/UX**
- All data management pages look and behave the same
- Consistent styling and interactions
- Easier to maintain design system

### **3. Faster Development**
- New admin pages can be created in minutes
- No need to recreate common patterns
- Focus on business logic, not UI boilerplate

### **4. Better Maintainability**
- Changes to common patterns affect all pages
- Single source of truth for UI components
- Easier to test and debug

### **5. Smaller Bundle Size**
- Eliminate duplicate code
- Tree-shake unused components
- Better code splitting

## 📋 **Migration Checklist**

### **Immediate Actions:**
- [x] Create common sections (`DataManagementSection`, `FormSection`, etc.)
- [x] Create feature sections (`UserManagementSection`, `CohortManagementSection`)
- [x] Create simplified admin pages using new sections
- [ ] Test new sections with real data
- [ ] Update existing pages to use new sections

### **Next Steps:**
- [ ] Consolidate table components
- [ ] Consolidate form components
- [ ] Consolidate modal components
- [ ] Remove duplicate components
- [ ] Update component exports
- [ ] Update documentation

### **Long-term:**
- [ ] Create more feature sections
- [ ] Add more common patterns
- [ ] Implement component testing
- [ ] Add Storybook documentation

## 🎨 **Usage Examples**

### **Creating a New Admin Page:**

```typescript
// 1. Create a feature section
export function ProposalManagementSection({ proposals, ... }) {
  return (
    <DataManagementSection
      data={proposals}
      title="Proposal Management"
      description="Manage student proposals and reviews"
      renderTable={() => <TableSection data={proposals} columns={columns} />}
      // ... other props
    />
  );
}

// 2. Use in page
export default function ProposalManagementPage() {
  const { proposals, ... } = useProposalManagement();
  
  return (
    <ProposalManagementSection
      proposals={proposals}
      onAddProposal={handleAdd}
      onEditProposal={handleEdit}
      // ... other handlers
    />
  );
}
```

### **Customizing Common Sections:**

```typescript
// Custom header
<DataManagementSection
  renderHeader={() => (
    <div className="custom-header">
      <h1>Custom Title</h1>
      <p>Custom description</p>
    </div>
  )}
  // ... other props
/>

// Custom table
<DataManagementSection
  renderTable={() => (
    <TableSection
      data={data}
      columns={customColumns}
      actions={(item) => <CustomActions item={item} />}
    />
  )}
  // ... other props
/>
```

## 🔧 **Development Guidelines**

### **1. When to Use Common Sections:**
- ✅ Standard CRUD operations
- ✅ Data tables with filtering/sorting
- ✅ Forms with validation
- ✅ Modal dialogs
- ✅ Standard admin pages

### **2. When to Create Custom Components:**
- ❌ Very specific business logic
- ❌ Complex interactive features
- ❌ Unique UI patterns
- ❌ Performance-critical components

### **3. Component Naming:**
- Common sections: `DataManagementSection`, `FormSection`
- Feature sections: `UserManagementSection`, `CohortManagementSection`
- Pages: `UserManagementPage`, `CohortManagementPage`

### **4. File Organization:**
- Common sections: `src/sections/common/`
- Feature sections: `src/sections/{feature}/`
- Pages: `src/pages/{role}/{feature}/`

This refactoring will significantly reduce project complexity while maintaining all existing functionality and improving developer experience.
